use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer, CloseAccount};

use crate::{Pool, Bet, GameType, BetData, GameResult, RouletteBet, CasinoError};

/// Resolve a bet using committed blockhash for randomness
pub fn resolve_bet(ctx: Context<ResolveBet>) -> Result<()> {
    let bet = &mut ctx.accounts.bet;
    let pool = &mut ctx.accounts.pool;
    let clock = Clock::get()?;

    // Ensure bet hasn't been resolved already
    require!(bet.result.is_none(), CasinoError::BetAlreadyResolved);

    // Ensure committed slot has been reached
    require!(clock.slot >= bet.committed_slot, CasinoError::SlotNotReached);

    // Get blockhash from the committed slot for randomness
    // For this implementation, we'll use the current slot's blockhash
    // In production, you'd want to use the exact committed slot's blockhash
    let recent_blockhashes = ctx.accounts.recent_blockhashes.to_account_info();
    let blockhash_data = recent_blockhashes.try_borrow_data()?;
    
    // Extract the most recent blockhash (simplified approach)
    // The recent_blockhashes sysvar contains multiple blockhashes
    let blockhash_bytes = if blockhash_data.len() >= 40 {
        &blockhash_data[8..40] // Skip 8-byte header, get 32-byte hash
    } else {
        // Fallback: use slot hash as randomness source
        let slot_bytes = bet.committed_slot.to_le_bytes();
        let mut hash_bytes = [0u8; 32];
        for (i, &byte) in slot_bytes.iter().enumerate() {
            hash_bytes[i % 32] ^= byte;
        }
        &hash_bytes[..]
    };
    
    let random_seed = u32::from_le_bytes([
        blockhash_bytes[0],
        blockhash_bytes[1], 
        blockhash_bytes[2],
        blockhash_bytes[3],
    ]);

    // Calculate game result based on game type
    let (game_outcome, player_won) = calculate_game_result(
        &bet.game_type,
        &bet.bet_data,
        random_seed,
    )?;

    // Calculate payout amount
    let payout_amount = if player_won {
        calculate_payout(
            bet.amount,
            &bet.game_type,
            &bet.bet_data,
            pool.house_edge,
        )?
    } else {
        0
    };

    // Store result in bet account
    bet.result = Some(GameResult {
        random_value: random_seed,
        game_outcome,
        player_won,
        payout_amount,
        blockhash: format!("{:?}", blockhash_bytes), // Simple debug format for now
    });

    // Process payout or loss
    if player_won {
        // Transfer payout from pool to player
        let pool_seeds = &[
            b"pool",
            pool.token_mint.as_ref(),
            pool.authority.as_ref(),
            &[pool.bump],
        ];
        let pool_signer = &[&pool_seeds[..]];

        let transfer_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.pool_vault.to_account_info(),
                to: ctx.accounts.player_token_account.to_account_info(),
                authority: pool.to_account_info(),
            },
            pool_signer,
        );
        token::transfer(transfer_ctx, payout_amount)?;

        // Update pool liquidity (subtract payout)
        pool.total_liquidity = pool.total_liquidity.checked_sub(payout_amount)
            .ok_or(CasinoError::InsufficientLiquidity)?;
        
        // Calculate net loss for pool (payout - original bet)
        let net_loss = payout_amount.checked_sub(bet.amount).unwrap_or(0);
        pool.total_profit = pool.total_profit.checked_sub(net_loss as i64)
            .ok_or(CasinoError::InsufficientLiquidity)?;
    } else {
        // Player lost - transfer bet amount from escrow to pool
        let bet_seeds = &[
            b"bet",
            bet.player.as_ref(),
            bet.pool.as_ref(),
            &(pool.bet_count - 1).to_le_bytes(), // bet_count was incremented in place_bet
            &[bet.bump],
        ];
        let bet_signer = &[&bet_seeds[..]];

        let transfer_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.bet_escrow.to_account_info(),
                to: ctx.accounts.pool_vault.to_account_info(),
                authority: bet.to_account_info(),
            },
            bet_signer,
        );
        token::transfer(transfer_ctx, bet.amount)?;

        // Update pool profit (add lost bet amount)
        pool.total_profit = pool.total_profit.checked_add(bet.amount as i64)
            .ok_or(CasinoError::PoolCapacityExceeded)?;
    }

    // Reduce active bets in pool
    pool.active_bets = pool.active_bets.checked_sub(bet.amount)
        .ok_or(CasinoError::InsufficientLiquidity)?;

    // Close bet escrow account and return rent to player
    let close_ctx = CpiContext::new_with_signer(
        ctx.accounts.token_program.to_account_info(),
        CloseAccount {
            account: ctx.accounts.bet_escrow.to_account_info(),
            destination: ctx.accounts.player.to_account_info(),
            authority: bet.to_account_info(),
        },
        &[&bet_seeds[..]],
    );
    token::close_account(close_ctx)?;

    msg!("Bet resolved: player_won={}, payout={}, game_outcome={}", 
         player_won, payout_amount, game_outcome);

    Ok(())
}

/// Calculate game result based on game type and random seed
fn calculate_game_result(
    game_type: &GameType,
    bet_data: &BetData,
    random_seed: u32,
) -> Result<(u32, bool)> {
    match (game_type, bet_data) {
        (GameType::CoinFlip, BetData::CoinFlip { choice }) => {
            let coin_result = random_seed % 2; // 0 = heads, 1 = tails
            let player_won = (*choice && coin_result == 0) || (!*choice && coin_result == 1);
            Ok((coin_result, player_won))
        },
        (GameType::DiceRoll, BetData::DiceRoll { target, is_over }) => {
            let dice_result = (random_seed % 11) + 2; // 2-12
            let player_won = if *is_over {
                dice_result > *target as u32
            } else {
                dice_result < *target as u32
            };
            Ok((dice_result, player_won))
        },
        (GameType::Roulette, BetData::Roulette { bet_type }) => {
            let roulette_result = random_seed % 37; // 0-36
            let player_won = match bet_type {
                RouletteBet::Red => {
                    // Red numbers: 1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36
                    matches!(roulette_result, 1|3|5|7|9|12|14|16|18|19|21|23|25|27|30|32|34|36)
                },
                RouletteBet::Black => {
                    // Black numbers: 2,4,6,8,10,11,13,15,17,20,22,24,26,28,29,31,33,35
                    matches!(roulette_result, 2|4|6|8|10|11|13|15|17|20|22|24|26|28|29|31|33|35)
                },
                RouletteBet::Even => roulette_result != 0 && roulette_result % 2 == 0,
                RouletteBet::Odd => roulette_result % 2 == 1,
                RouletteBet::Number { value } => roulette_result == *value as u32,
            };
            Ok((roulette_result, player_won))
        },
        _ => err!(CasinoError::InvalidGameData),
    }
}

/// Calculate payout amount based on game type and house edge
fn calculate_payout(
    bet_amount: u64,
    game_type: &GameType,
    bet_data: &BetData,
    house_edge_bp: u16,
) -> Result<u64> {
    let base_multiplier = match (game_type, bet_data) {
        (GameType::CoinFlip, BetData::CoinFlip { .. }) => 2.0, // 2x payout
        (GameType::DiceRoll, BetData::DiceRoll { target, is_over }) => {
            // Calculate odds based on probability
            let winning_outcomes = if *is_over {
                (12 - *target) as f64
            } else {
                (*target - 2) as f64
            };
            11.0 / winning_outcomes // Total outcomes / winning outcomes
        },
        (GameType::Roulette, BetData::Roulette { bet_type }) => {
            match bet_type {
                RouletteBet::Red | RouletteBet::Black | RouletteBet::Even | RouletteBet::Odd => 2.0,
                RouletteBet::Number { .. } => 36.0,
            }
        },
        _ => return err!(CasinoError::InvalidGameData),
    };

    // Apply house edge (reduce payout by house edge percentage)
    let house_edge_factor = 1.0 - (house_edge_bp as f64 / 10000.0);
    let final_multiplier = base_multiplier * house_edge_factor;
    
    let payout = (bet_amount as f64 * final_multiplier) as u64;
    
    // Ensure payout is at least the original bet amount for wins
    Ok(payout.max(bet_amount))
}

#[derive(Accounts)]
pub struct ResolveBet<'info> {
    /// Player who placed the bet
    #[account(mut)]
    pub player: Signer<'info>,

    /// Pool associated with the bet
    #[account(
        mut,
        seeds = [b"pool", pool.token_mint.as_ref(), pool.authority.as_ref()],
        bump = pool.bump
    )]
    pub pool: Account<'info, Pool>,

    /// Bet account to resolve
    #[account(
        mut,
        constraint = bet.player == player.key(),
        constraint = bet.pool == pool.key(),
        constraint = bet.result.is_none() @ CasinoError::BetAlreadyResolved
    )]
    pub bet: Account<'info, Bet>,

    /// Pool's token vault
    #[account(
        mut,
        constraint = pool_vault.key() == pool.token_vault,
        constraint = pool_vault.mint == pool.token_mint
    )]
    pub pool_vault: Account<'info, TokenAccount>,

    /// Bet escrow token account
    #[account(
        mut,
        seeds = [b"bet_escrow", bet.key().as_ref()],
        bump,
        constraint = bet_escrow.mint == pool.token_mint
    )]
    pub bet_escrow: Account<'info, TokenAccount>,

    /// Player's token account (destination for winnings)
    #[account(
        mut,
        constraint = player_token_account.mint == pool.token_mint,
        constraint = player_token_account.owner == player.key()
    )]
    pub player_token_account: Account<'info, TokenAccount>,

    /// Recent blockhashes sysvar for randomness
    /// CHECK: This is the recent blockhashes sysvar
    #[account(address = solana_program::sysvar::recent_blockhashes::id())]
    pub recent_blockhashes: UncheckedAccount<'info>,

    /// SPL Token program
    pub token_program: Program<'info, Token>,
}
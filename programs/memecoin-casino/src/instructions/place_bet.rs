use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::{Pool, Bet, GameType, BetData, CasinoError};

/// Place a bet in a liquidity pool with escrow and randomness commitment
pub fn place_bet(
    ctx: Context<PlaceBet>,
    amount: u64,
    game_type: GameType,
    bet_data: BetData,
) -> Result<()> {
    let pool = &mut ctx.accounts.pool;
    let bet = &mut ctx.accounts.bet;
    let clock = Clock::get()?;

    // Validate bet amount is not zero
    require!(amount > 0, CasinoError::ZeroBetAmount);

    // Validate bet amount doesn't exceed 1% of pool liquidity
    let max_bet = pool.total_liquidity / 100; // 1% of pool
    require!(amount <= max_bet, CasinoError::BetTooLarge);

    // Validate pool has sufficient available liquidity
    let available_liquidity = pool.total_liquidity.checked_sub(pool.active_bets)
        .ok_or(CasinoError::InsufficientLiquidity)?;
    require!(amount <= available_liquidity, CasinoError::InsufficientLiquidity);

    // Additional safety check: ensure player has sufficient balance
    require!(
        ctx.accounts.player_token_account.amount >= amount,
        CasinoError::InsufficientDeposit
    );

    // Validate game-specific bet data
    validate_bet_data(&game_type, &bet_data)?;

    // Get current slot and commit to future slot for randomness
    let current_slot = clock.slot;
    let committed_slot = current_slot + 2; // Use slot 2 blocks in the future

    // Initialize bet account
    bet.player = ctx.accounts.player.key();
    bet.pool = pool.key();
    bet.amount = amount;
    bet.game_type = game_type;
    bet.bet_data = bet_data;
    bet.committed_slot = committed_slot;
    bet.result = None;
    bet.created_at = clock.unix_timestamp;
    bet.bump = ctx.bumps.bet;

    // Transfer bet amount from player to escrow (bet account's token account)
    let transfer_ctx = CpiContext::new(
        ctx.accounts.token_program.to_account_info(),
        Transfer {
            from: ctx.accounts.player_token_account.to_account_info(),
            to: ctx.accounts.bet_escrow.to_account_info(),
            authority: ctx.accounts.player.to_account_info(),
        },
    );
    token::transfer(transfer_ctx, amount)?;

    // Update pool statistics with overflow protection
    pool.active_bets = pool.active_bets.checked_add(amount)
        .ok_or(CasinoError::PoolCapacityExceeded)?;
    pool.total_volume = pool.total_volume.checked_add(amount)
        .ok_or(CasinoError::PoolCapacityExceeded)?;
    pool.bet_count = pool.bet_count.checked_add(1)
        .ok_or(CasinoError::PoolCapacityExceeded)?;

    msg!("Bet placed: {} tokens, game: {:?}, committed slot: {}", 
         amount, bet.game_type, committed_slot);

    Ok(())
}

/// Validate game-specific bet data
fn validate_bet_data(game_type: &GameType, bet_data: &BetData) -> Result<()> {
    match (game_type, bet_data) {
        (GameType::CoinFlip, BetData::CoinFlip { .. }) => Ok(()),
        (GameType::DiceRoll, BetData::DiceRoll { target, .. }) => {
            require!(*target >= 2 && *target <= 12, CasinoError::InvalidDiceTarget);
            Ok(())
        },
        (GameType::Roulette, BetData::Roulette { bet_type }) => {
            match bet_type {
                crate::RouletteBet::Number { value } => {
                    require!(*value <= 36, CasinoError::InvalidRouletteNumber);
                    Ok(())
                },
                _ => Ok(()),
            }
        },
        _ => err!(CasinoError::InvalidGameData),
    }
}

#[derive(Accounts)]
#[instruction(amount: u64, game_type: GameType, bet_data: BetData)]
pub struct PlaceBet<'info> {
    /// Player placing the bet
    #[account(mut)]
    pub player: Signer<'info>,

    /// Pool to bet in
    #[account(
        mut,
        seeds = [b"pool", pool.token_mint.as_ref(), pool.authority.as_ref()],
        bump = pool.bump
    )]
    pub pool: Account<'info, Pool>,

    /// Bet account to store bet data
    #[account(
        init,
        payer = player,
        space = 500, // Conservative space allocation for Bet account
        seeds = [b"bet", player.key().as_ref(), pool.key().as_ref(), &pool.bet_count.to_le_bytes()],
        bump
    )]
    pub bet: Account<'info, Bet>,

    /// Player's token account (source of bet funds)
    #[account(
        mut,
        constraint = player_token_account.mint == pool.token_mint,
        constraint = player_token_account.owner == player.key()
    )]
    pub player_token_account: Account<'info, TokenAccount>,

    /// Bet escrow token account (holds bet amount until resolution)
    #[account(
        init,
        payer = player,
        token::mint = pool.token_mint,
        token::authority = bet,
        seeds = [b"bet_escrow", bet.key().as_ref()],
        bump
    )]
    pub bet_escrow: Account<'info, TokenAccount>,

    /// SPL Token program
    pub token_program: Program<'info, Token>,
    
    /// System program
    pub system_program: Program<'info, System>,
    
    /// Rent sysvar
    pub rent: Sysvar<'info, Rent>,
}
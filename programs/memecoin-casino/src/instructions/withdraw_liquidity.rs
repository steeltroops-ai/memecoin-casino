use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::{Pool, CasinoError};

#[derive(Accounts)]
pub struct WithdrawLiquidity<'info> {
    /// Pool authority (must be the pool creator)
    #[account(mut)]
    pub authority: Signer<'info>,

    /// Pool account
    #[account(
        mut,
        constraint = pool.authority == authority.key() @ CasinoError::UnauthorizedPoolAccess,
        seeds = [b"pool", pool.token_mint.as_ref(), authority.key().as_ref()],
        bump = pool.bump
    )]
    pub pool: Account<'info, Pool>,

    /// Pool's token vault
    #[account(
        mut,
        constraint = token_vault.key() == pool.token_vault,
    )]
    pub token_vault: Account<'info, TokenAccount>,

    /// Authority's token account to receive withdrawn tokens
    #[account(
        mut,
        constraint = authority_token_account.mint == pool.token_mint,
        constraint = authority_token_account.owner == authority.key()
    )]
    pub authority_token_account: Account<'info, TokenAccount>,

    /// Token program
    pub token_program: Program<'info, Token>,
}

pub fn withdraw_liquidity(
    ctx: Context<WithdrawLiquidity>,
    amount: u64,
) -> Result<()> {
    let pool = &mut ctx.accounts.pool;

    // Calculate available liquidity (total - active bets)
    let available_liquidity = pool.total_liquidity.saturating_sub(pool.active_bets);

    // Validate withdrawal amount
    require!(amount > 0, CasinoError::ZeroBetAmount);
    require!(
        amount <= available_liquidity,
        CasinoError::ActiveBetsExist
    );

    // Validate vault has sufficient balance
    require!(
        ctx.accounts.token_vault.amount >= amount,
        CasinoError::InsufficientLiquidity
    );

    // Create PDA signer seeds for the pool
    let pool_seeds = &[
        b"pool",
        pool.token_mint.as_ref(),
        pool.authority.as_ref(),
        &[pool.bump],
    ];
    let signer_seeds = &[&pool_seeds[..]];

    // Transfer tokens from vault to authority
    let transfer_ctx = CpiContext::new_with_signer(
        ctx.accounts.token_program.to_account_info(),
        Transfer {
            from: ctx.accounts.token_vault.to_account_info(),
            to: ctx.accounts.authority_token_account.to_account_info(),
            authority: ctx.accounts.pool.to_account_info(),
        },
        signer_seeds,
    );

    token::transfer(transfer_ctx, amount)?;

    // Update pool liquidity
    pool.total_liquidity = pool.total_liquidity.saturating_sub(amount);

    msg!(
        "Withdrew {} tokens from pool, remaining liquidity: {}",
        amount,
        pool.total_liquidity
    );

    Ok(())
}
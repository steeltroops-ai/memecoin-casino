use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

use crate::{Pool, CasinoError};

/// Minimum deposit required to create a pool (100 tokens)
pub const MIN_POOL_DEPOSIT: u64 = 100;

/// Maximum house edge allowed (500 basis points = 5%)
pub const MAX_HOUSE_EDGE: u16 = 500;

/// Minimum house edge allowed (200 basis points = 2%)
pub const MIN_HOUSE_EDGE: u16 = 200;

#[derive(Accounts)]
#[instruction(house_edge: u16)]
pub struct CreatePool<'info> {
    /// Pool creator and authority
    #[account(mut)]
    pub authority: Signer<'info>,

    /// SPL token mint for the pool
    pub token_mint: Account<'info, Mint>,

    /// Authority's token account to deposit from
    #[account(
        mut,
        constraint = authority_token_account.mint == token_mint.key(),
        constraint = authority_token_account.owner == authority.key()
    )]
    pub authority_token_account: Account<'info, TokenAccount>,

    /// Pool account (PDA)
    #[account(
        init,
        payer = authority,
        space = 8 + std::mem::size_of::<Pool>(),
        seeds = [b"pool", token_mint.key().as_ref(), authority.key().as_ref()],
        bump
    )]
    pub pool: Account<'info, Pool>,

    /// Token vault account for the pool
    #[account(
        init,
        payer = authority,
        token::mint = token_mint,
        token::authority = pool,
        seeds = [b"vault", pool.key().as_ref()],
        bump
    )]
    pub token_vault: Account<'info, TokenAccount>,

    /// Token program
    pub token_program: Program<'info, Token>,
    
    /// System program
    pub system_program: Program<'info, System>,
    
    /// Rent sysvar
    pub rent: Sysvar<'info, Rent>,
}

pub fn create_pool(
    ctx: Context<CreatePool>,
    initial_deposit: u64,
    house_edge: u16,
) -> Result<()> {
    // Validate house edge is within allowed range
    require!(
        house_edge >= MIN_HOUSE_EDGE && house_edge <= MAX_HOUSE_EDGE,
        CasinoError::InvalidHouseEdge
    );

    // Validate minimum deposit requirement
    require!(
        initial_deposit >= MIN_POOL_DEPOSIT,
        CasinoError::InsufficientDeposit
    );

    // Validate authority has sufficient balance
    require!(
        ctx.accounts.authority_token_account.amount >= initial_deposit,
        CasinoError::InsufficientDeposit
    );

    let pool = &mut ctx.accounts.pool;
    let clock = Clock::get()?;

    // Initialize pool account
    pool.authority = ctx.accounts.authority.key();
    pool.token_mint = ctx.accounts.token_mint.key();
    pool.token_vault = ctx.accounts.token_vault.key();
    pool.total_liquidity = initial_deposit;
    pool.active_bets = 0;
    pool.house_edge = house_edge;
    pool.total_volume = 0;
    pool.total_profit = 0;
    pool.bet_count = 0;
    pool.created_at = clock.unix_timestamp;
    pool.bump = ctx.bumps.pool;

    // Transfer initial deposit to pool vault
    let transfer_ctx = CpiContext::new(
        ctx.accounts.token_program.to_account_info(),
        Transfer {
            from: ctx.accounts.authority_token_account.to_account_info(),
            to: ctx.accounts.token_vault.to_account_info(),
            authority: ctx.accounts.authority.to_account_info(),
        },
    );

    token::transfer(transfer_ctx, initial_deposit)?;

    msg!(
        "Pool created for mint {} with {} tokens, house edge: {}bp",
        ctx.accounts.token_mint.key(),
        initial_deposit,
        house_edge
    );

    Ok(())
}
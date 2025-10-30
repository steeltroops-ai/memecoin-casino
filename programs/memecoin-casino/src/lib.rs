use anchor_lang::prelude::*;

declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

pub mod instructions;
pub use instructions::*;

#[program]
pub mod memecoin_casino {
    use super::*;

    /// Create a new liquidity pool for an SPL token
    pub fn create_pool(
        ctx: Context<CreatePool>,
        initial_deposit: u64,
        house_edge: u16,
    ) -> Result<()> {
        instructions::create_pool(ctx, initial_deposit, house_edge)
    }

    /// Withdraw liquidity from a pool (only available liquidity, not locked in active bets)
    pub fn withdraw_liquidity(
        ctx: Context<WithdrawLiquidity>,
        amount: u64,
    ) -> Result<()> {
        instructions::withdraw_liquidity(ctx, amount)
    }

    /// Place a bet in a liquidity pool with escrow and randomness commitment
    pub fn place_bet(
        ctx: Context<PlaceBet>,
        amount: u64,
        game_type: GameType,
        bet_data: BetData,
    ) -> Result<()> {
        instructions::place_bet(ctx, amount, game_type, bet_data)
    }

    /// Resolve a bet using committed blockhash for provably fair randomness
    pub fn resolve_bet(ctx: Context<ResolveBet>) -> Result<()> {
        instructions::resolve_bet(ctx)
    }
}

// ============================================================================
// Account Structures
// ============================================================================

/// Pool account structure with liquidity tracking and metadata
/// Represents a liquidity pool for a specific SPL token where users can bet
#[account]
pub struct Pool {
    /// Pool creator and authority
    pub authority: Pubkey,
    /// SPL token mint for this pool
    pub token_mint: Pubkey,
    /// Token account holding the pool's liquidity
    pub token_vault: Pubkey,
    /// Total tokens deposited in the pool
    pub total_liquidity: u64,
    /// Tokens currently locked in active bets
    pub active_bets: u64,
    /// House edge in basis points (200 = 2%)
    pub house_edge: u16,
    /// Total volume processed by this pool
    pub total_volume: u64,
    /// Net profit for the pool (can be negative)
    pub total_profit: i64,
    /// Number of bets processed
    pub bet_count: u64,
    /// Unix timestamp when pool was created
    pub created_at: i64,
    /// PDA bump seed
    pub bump: u8,
}

/// Bet account structure with game data and randomness commitment
/// Represents an individual bet placed by a player
#[account]
pub struct Bet {
    /// Player who placed the bet
    pub player: Pubkey,
    /// Pool associated with this bet
    pub pool: Pubkey,
    /// Bet amount in tokens
    pub amount: u64,
    /// Type of casino game
    pub game_type: GameType,
    /// Game-specific betting data
    pub bet_data: BetData,
    /// Committed slot for future randomness
    pub committed_slot: u64,
    /// Game result after resolution (None if unresolved)
    pub result: Option<GameResult>,
    /// Unix timestamp when bet was placed
    pub created_at: i64,
    /// PDA bump seed
    pub bump: u8,
}

// ============================================================================
// Enums and Game Data Structures
// ============================================================================

/// GameType enum for different casino games
#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum GameType {
    /// Simple coin flip game (heads/tails)
    CoinFlip,
    /// Dice roll game with over/under betting
    DiceRoll,
    /// Roulette game with multiple bet types
    Roulette,
}

/// BetData enum containing game-specific betting information
#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub enum BetData {
    /// Coin flip bet data
    CoinFlip { 
        /// Player's choice: true = heads, false = tails
        choice: bool 
    },
    /// Dice roll bet data
    DiceRoll { 
        /// Target number (2-12)
        target: u8, 
        /// Bet type: true = over, false = under
        is_over: bool 
    },
    /// Roulette bet data
    Roulette { 
        /// Type of roulette bet
        bet_type: RouletteBet 
    },
}

/// Roulette betting options
#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub enum RouletteBet {
    /// Bet on red numbers
    Red,
    /// Bet on black numbers  
    Black,
    /// Bet on even numbers
    Even,
    /// Bet on odd numbers
    Odd,
    /// Bet on specific number (0-36)
    Number { value: u8 },
}

/// Game result after bet resolution
#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct GameResult {
    /// The random value generated from blockhash
    pub random_value: u32,
    /// The game-specific result (coin side, dice number, roulette number)
    pub game_outcome: u32,
    /// Whether the player won
    pub player_won: bool,
    /// Payout amount (0 if lost)
    pub payout_amount: u64,
    /// Blockhash used for randomness
    pub blockhash: String,
}

// ============================================================================
// Error Types
// ============================================================================

/// Custom error types for casino-specific validation failures
#[error_code]
pub enum CasinoError {
    #[msg("Insufficient pool liquidity for this bet")]
    InsufficientLiquidity,
    
    #[msg("Bet amount exceeds maximum allowed (1% of pool)")]
    BetTooLarge,
    
    #[msg("Invalid game parameters provided")]
    InvalidGameData,
    
    #[msg("Bet has already been resolved")]
    BetAlreadyResolved,
    
    #[msg("Cannot resolve bet yet, committed slot not reached")]
    SlotNotReached,
    
    #[msg("Unauthorized access to pool operations")]
    UnauthorizedPoolAccess,
    
    #[msg("Minimum pool deposit requirement not met")]
    InsufficientDeposit,
    
    #[msg("Invalid dice roll target (must be 2-12)")]
    InvalidDiceTarget,
    
    #[msg("Invalid roulette number (must be 0-36)")]
    InvalidRouletteNumber,
    
    #[msg("Pool has active bets, cannot withdraw full amount")]
    ActiveBetsExist,
    
    #[msg("House edge must be between 200-500 basis points (2-5%)")]
    InvalidHouseEdge,
    
    #[msg("Bet amount must be greater than zero")]
    ZeroBetAmount,
    
    #[msg("Pool is at maximum capacity")]
    PoolCapacityExceeded,
}
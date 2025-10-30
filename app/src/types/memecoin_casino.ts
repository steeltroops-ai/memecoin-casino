export type MemecoinCasino = {
  "version": "0.1.0",
  "name": "memecoin_casino",
  "address": string,
  "instructions": [
    {
      "name": "createPool",
      "accounts": [
        {
          "name": "pool",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "tokenMint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authorityTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "initialDeposit",
          "type": "u64"
        },
        {
          "name": "houseEdge",
          "type": "u16"
        }
      ]
    },
    {
      "name": "withdrawLiquidity",
      "accounts": [
        {
          "name": "pool",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "tokenVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authorityTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        }
      ]
    },
    {
      "name": "placeBet",
      "accounts": [
        {
          "name": "bet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "pool",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "player",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "playerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "slotHashes",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "gameType",
          "type": {
            "defined": "GameType"
          }
        },
        {
          "name": "betData",
          "type": {
            "defined": "BetData"
          }
        }
      ]
    },
    {
      "name": "resolveBet",
      "accounts": [
        {
          "name": "bet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "pool",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "player",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "playerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "slotHashes",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "Pool",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "publicKey"
          },
          {
            "name": "tokenMint",
            "type": "publicKey"
          },
          {
            "name": "tokenVault",
            "type": "publicKey"
          },
          {
            "name": "totalLiquidity",
            "type": "u64"
          },
          {
            "name": "activeBets",
            "type": "u64"
          },
          {
            "name": "houseEdge",
            "type": "u16"
          },
          {
            "name": "totalVolume",
            "type": "u64"
          },
          {
            "name": "totalProfit",
            "type": "i64"
          },
          {
            "name": "betCount",
            "type": "u64"
          },
          {
            "name": "createdAt",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "Bet",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "player",
            "type": "publicKey"
          },
          {
            "name": "pool",
            "type": "publicKey"
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "gameType",
            "type": {
              "defined": "GameType"
            }
          },
          {
            "name": "betData",
            "type": {
              "defined": "BetData"
            }
          },
          {
            "name": "committedSlot",
            "type": "u64"
          },
          {
            "name": "result",
            "type": {
              "option": {
                "defined": "GameResult"
              }
            }
          },
          {
            "name": "createdAt",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "types": [
    {
      "name": "GameType",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "CoinFlip"
          },
          {
            "name": "DiceRoll"
          },
          {
            "name": "Roulette"
          }
        ]
      }
    },
    {
      "name": "BetData",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "CoinFlip",
            "fields": [
              {
                "name": "choice",
                "type": "bool"
              }
            ]
          },
          {
            "name": "DiceRoll",
            "fields": [
              {
                "name": "target",
                "type": "u8"
              },
              {
                "name": "isOver",
                "type": "bool"
              }
            ]
          },
          {
            "name": "Roulette",
            "fields": [
              {
                "name": "betType",
                "type": {
                  "defined": "RouletteBet"
                }
              }
            ]
          }
        ]
      }
    },
    {
      "name": "RouletteBet",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "Red"
          },
          {
            "name": "Black"
          },
          {
            "name": "Even"
          },
          {
            "name": "Odd"
          },
          {
            "name": "Number",
            "fields": [
              {
                "name": "value",
                "type": "u8"
              }
            ]
          }
        ]
      }
    },
    {
      "name": "GameResult",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "randomValue",
            "type": "u32"
          },
          {
            "name": "gameOutcome",
            "type": "u32"
          },
          {
            "name": "playerWon",
            "type": "bool"
          },
          {
            "name": "payoutAmount",
            "type": "u64"
          },
          {
            "name": "blockhash",
            "type": "string"
          }
        ]
      }
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "InsufficientLiquidity",
      "msg": "Insufficient pool liquidity for this bet"
    },
    {
      "code": 6001,
      "name": "BetTooLarge",
      "msg": "Bet amount exceeds maximum allowed (1% of pool)"
    },
    {
      "code": 6002,
      "name": "InvalidGameData",
      "msg": "Invalid game parameters provided"
    },
    {
      "code": 6003,
      "name": "BetAlreadyResolved",
      "msg": "Bet has already been resolved"
    },
    {
      "code": 6004,
      "name": "SlotNotReached",
      "msg": "Cannot resolve bet yet, committed slot not reached"
    },
    {
      "code": 6005,
      "name": "UnauthorizedPoolAccess",
      "msg": "Unauthorized access to pool operations"
    },
    {
      "code": 6006,
      "name": "InsufficientDeposit",
      "msg": "Minimum pool deposit requirement not met"
    },
    {
      "code": 6007,
      "name": "InvalidDiceTarget",
      "msg": "Invalid dice roll target (must be 2-12)"
    },
    {
      "code": 6008,
      "name": "InvalidRouletteNumber",
      "msg": "Invalid roulette number (must be 0-36)"
    },
    {
      "code": 6009,
      "name": "ActiveBetsExist",
      "msg": "Pool has active bets, cannot withdraw full amount"
    },
    {
      "code": 6010,
      "name": "InvalidHouseEdge",
      "msg": "House edge must be between 200-500 basis points (2-5%)"
    },
    {
      "code": 6011,
      "name": "ZeroBetAmount",
      "msg": "Bet amount must be greater than zero"
    },
    {
      "code": 6012,
      "name": "PoolCapacityExceeded",
      "msg": "Pool is at maximum capacity"
    }
  ]
};

export const IDL: MemecoinCasino = {
  "version": "0.1.0",
  "name": "memecoin_casino",
  "address": "Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS",
  "instructions": [
    {
      "name": "createPool",
      "accounts": [
        {
          "name": "pool",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "tokenMint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authorityTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "initialDeposit",
          "type": "u64"
        },
        {
          "name": "houseEdge",
          "type": "u16"
        }
      ]
    },
    {
      "name": "withdrawLiquidity",
      "accounts": [
        {
          "name": "pool",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "tokenVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authorityTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        }
      ]
    },
    {
      "name": "placeBet",
      "accounts": [
        {
          "name": "bet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "pool",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "player",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "playerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "slotHashes",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "gameType",
          "type": {
            "defined": "GameType"
          }
        },
        {
          "name": "betData",
          "type": {
            "defined": "BetData"
          }
        }
      ]
    },
    {
      "name": "resolveBet",
      "accounts": [
        {
          "name": "bet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "pool",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "player",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "playerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "slotHashes",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "Pool",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "publicKey"
          },
          {
            "name": "tokenMint",
            "type": "publicKey"
          },
          {
            "name": "tokenVault",
            "type": "publicKey"
          },
          {
            "name": "totalLiquidity",
            "type": "u64"
          },
          {
            "name": "activeBets",
            "type": "u64"
          },
          {
            "name": "houseEdge",
            "type": "u16"
          },
          {
            "name": "totalVolume",
            "type": "u64"
          },
          {
            "name": "totalProfit",
            "type": "i64"
          },
          {
            "name": "betCount",
            "type": "u64"
          },
          {
            "name": "createdAt",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "Bet",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "player",
            "type": "publicKey"
          },
          {
            "name": "pool",
            "type": "publicKey"
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "gameType",
            "type": {
              "defined": "GameType"
            }
          },
          {
            "name": "betData",
            "type": {
              "defined": "BetData"
            }
          },
          {
            "name": "committedSlot",
            "type": "u64"
          },
          {
            "name": "result",
            "type": {
              "option": {
                "defined": "GameResult"
              }
            }
          },
          {
            "name": "createdAt",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "types": [
    {
      "name": "GameType",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "CoinFlip"
          },
          {
            "name": "DiceRoll"
          },
          {
            "name": "Roulette"
          }
        ]
      }
    },
    {
      "name": "BetData",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "CoinFlip",
            "fields": [
              {
                "name": "choice",
                "type": "bool"
              }
            ]
          },
          {
            "name": "DiceRoll",
            "fields": [
              {
                "name": "target",
                "type": "u8"
              },
              {
                "name": "isOver",
                "type": "bool"
              }
            ]
          },
          {
            "name": "Roulette",
            "fields": [
              {
                "name": "betType",
                "type": {
                  "defined": "RouletteBet"
                }
              }
            ]
          }
        ]
      }
    },
    {
      "name": "RouletteBet",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "Red"
          },
          {
            "name": "Black"
          },
          {
            "name": "Even"
          },
          {
            "name": "Odd"
          },
          {
            "name": "Number",
            "fields": [
              {
                "name": "value",
                "type": "u8"
              }
            ]
          }
        ]
      }
    },
    {
      "name": "GameResult",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "randomValue",
            "type": "u32"
          },
          {
            "name": "gameOutcome",
            "type": "u32"
          },
          {
            "name": "playerWon",
            "type": "bool"
          },
          {
            "name": "payoutAmount",
            "type": "u64"
          },
          {
            "name": "blockhash",
            "type": "string"
          }
        ]
      }
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "InsufficientLiquidity",
      "msg": "Insufficient pool liquidity for this bet"
    },
    {
      "code": 6001,
      "name": "BetTooLarge",
      "msg": "Bet amount exceeds maximum allowed (1% of pool)"
    },
    {
      "code": 6002,
      "name": "InvalidGameData",
      "msg": "Invalid game parameters provided"
    },
    {
      "code": 6003,
      "name": "BetAlreadyResolved",
      "msg": "Bet has already been resolved"
    },
    {
      "code": 6004,
      "name": "SlotNotReached",
      "msg": "Cannot resolve bet yet, committed slot not reached"
    },
    {
      "code": 6005,
      "name": "UnauthorizedPoolAccess",
      "msg": "Unauthorized access to pool operations"
    },
    {
      "code": 6006,
      "name": "InsufficientDeposit",
      "msg": "Minimum pool deposit requirement not met"
    },
    {
      "code": 6007,
      "name": "InvalidDiceTarget",
      "msg": "Invalid dice roll target (must be 2-12)"
    },
    {
      "code": 6008,
      "name": "InvalidRouletteNumber",
      "msg": "Invalid roulette number (must be 0-36)"
    },
    {
      "code": 6009,
      "name": "ActiveBetsExist",
      "msg": "Pool has active bets, cannot withdraw full amount"
    },
    {
      "code": 6010,
      "name": "InvalidHouseEdge",
      "msg": "House edge must be between 200-500 basis points (2-5%)"
    },
    {
      "code": 6011,
      "name": "ZeroBetAmount",
      "msg": "Bet amount must be greater than zero"
    },
    {
      "code": 6012,
      "name": "PoolCapacityExceeded",
      "msg": "Pool is at maximum capacity"
    }
  ]
};

// Type definitions for easier use
export type GameType = 'CoinFlip' | 'DiceRoll' | 'Roulette';

export type BetData = 
  | { coinFlip: { choice: boolean } }
  | { diceRoll: { target: number; isOver: boolean } }
  | { roulette: { betType: RouletteBet } };

export type RouletteBet = 
  | { red: {} }
  | { black: {} }
  | { even: {} }
  | { odd: {} }
  | { number: { value: number } };

export interface GameResult {
  randomValue: number;
  gameOutcome: number;
  playerWon: boolean;
  payoutAmount: number;
  blockhash: string;
}

export interface Pool {
  authority: string;
  tokenMint: string;
  tokenVault: string;
  totalLiquidity: number;
  activeBets: number;
  houseEdge: number;
  totalVolume: number;
  totalProfit: number;
  betCount: number;
  createdAt: number;
  bump: number;
}

export interface Bet {
  player: string;
  pool: string;
  amount: number;
  gameType: GameType;
  betData: BetData;
  committedSlot: number;
  result: GameResult | null;
  createdAt: number;
  bump: number;
}
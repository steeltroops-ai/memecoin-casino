// Mock for @solana/spl-token

export const TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

export const getAssociatedTokenAddress = jest.fn(() =>
    Promise.resolve('mockAssociatedTokenAddress')
);

export const createAssociatedTokenAccountInstruction = jest.fn();
export const createTransferInstruction = jest.fn();
export const getAccount = jest.fn();
export const getMint = jest.fn();
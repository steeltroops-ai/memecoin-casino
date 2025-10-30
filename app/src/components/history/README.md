# Bet History Components

This directory contains components for displaying and verifying bet history in the MemeCoin Casino application.

## Components

### BetHistory

The main component for displaying a user's betting history with filtering, sorting, and pagination capabilities.

**Features:**
- Displays past bets with pagination (10 items per page)
- Filtering by game type (CoinFlip, DiceRoll, Roulette) and status (resolved/pending)
- Sorting by date, amount, and game type
- Search functionality
- Statistics summary (total bets, win rate, etc.)
- Links to Solana Explorer for each bet
- Verification button for resolved bets

**Usage:**
```tsx
import { BetHistory } from '@/components/history';

function HistoryPage() {
  return (
    <div>
      <BetHistory />
    </div>
  );
}
```

**Props:**
- `className?: string` - Optional CSS class name

### VerifyResult

A modal component for displaying provably fair verification details for a specific bet.

**Features:**
- Shows step-by-step calculation verification
- Displays blockchain proof (blockhash, bet address, etc.)
- Links to Solana Explorer for external verification
- Explains how to independently verify results
- Copy-to-clipboard functionality for addresses and hashes

**Usage:**
```tsx
import { VerifyResult } from '@/components/history';

function MyComponent() {
  const [showVerification, setShowVerification] = useState(false);
  const [selectedBet, setSelectedBet] = useState(null);

  return (
    <>
      {/* Your component content */}
      
      {showVerification && selectedBet && (
        <VerifyResult
          bet={selectedBet}
          onClose={() => setShowVerification(false)}
        />
      )}
    </>
  );
}
```

**Props:**
- `bet: { address: PublicKey; account: Bet }` - The bet to verify
- `onClose: () => void` - Callback when modal is closed

## Data Flow

1. **BetHistory** component loads bets using `useCasinoProgram().getPlayerBets()`
2. Bets are filtered, sorted, and paginated based on user selections
3. Each bet row displays basic information and action buttons
4. Clicking "Verify" opens the **VerifyResult** modal
5. **VerifyResult** calculates and displays verification details

## Requirements Satisfied

This implementation satisfies the following requirements from the specification:

- **1.3**: Display verification details (blockhash, bet ID, calculation)
- **1.4**: Provide links to verify blockhash on Solana Explorer  
- **8.1**: Display all past bets with timestamps, amounts, and results
- **8.2**: Include transaction links to Solana Explorer
- **8.4**: Display verification details for specific results

## Testing

Run the tests with:
```bash
npm test app/src/components/history/__tests__/BetHistory.test.tsx
```

## Integration

The components are exported from the main components index:
```tsx
import { BetHistory, VerifyResult } from '@/components';
```

A dedicated history page is available at `/history` route.
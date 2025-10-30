# UI Components Library

A comprehensive UI component library following DJI-inspired design with Stake.com interactions for the MemeCoin Casino application.

## Design System

### Color Palette (DJI-inspired)
- **Primary Colors**: Deep blacks (#000000, #1a1a1a), whites (#ffffff)
- **DJI Blues**: Primary (#0066cc), Secondary (#004499), Bright (#00aaff)
- **Accent Colors**: Orange (#ff6600) for warnings
- **Status Colors**: Green (#00cc66), Red (#ff3366), Yellow (#ffaa00), Blue (#0099ff)

### Typography
- **Font Family**: System fonts with fallbacks
- **Font Weights**: Normal (400), Medium (500), Semibold (600), Bold (700)
- **Font Sizes**: sm (14px), base (16px), lg (18px), xl (20px), 2xl (24px), 3xl (30px), 4xl (36px)

### Spacing Scale
- **Base Unit**: 4px
- **Scale**: 1 (4px), 2 (8px), 3 (12px), 4 (16px), 6 (24px), 8 (32px)

## Components

### Button

A comprehensive button component with multiple variants, sizes, and states.

#### Features
- ✅ Multiple variants (primary, secondary, success, warning, danger, ghost, link)
- ✅ Four sizes (sm, md, lg, xl)
- ✅ Loading states with spinner
- ✅ Icon support (left/right positioning)
- ✅ Full accessibility support (ARIA, keyboard navigation)
- ✅ Responsive design
- ✅ Theme integration
- ✅ TypeScript support
- ✅ Comprehensive testing

#### Usage

```tsx
import { Button } from '@/components/ui';

// Basic usage
<Button>Click me</Button>

// With variant and size
<Button variant="primary" size="lg">
  Large Primary Button
</Button>

// With loading state
<Button loading loadingText="Processing...">
  Submit
</Button>

// With icons
<Button leftIcon={<PlusIcon />} rightIcon={<ArrowIcon />}>
  Add Item
</Button>

// Full width
<Button fullWidth>
  Full Width Button
</Button>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `ButtonVariant` | `'primary'` | Visual style variant |
| `size` | `ButtonSize` | `'md'` | Button size |
| `state` | `ButtonState` | `'idle'` | Current button state |
| `loading` | `boolean` | `false` | Show loading spinner |
| `loadingText` | `string` | - | Text during loading |
| `fullWidth` | `boolean` | `false` | Take full container width |
| `leftIcon` | `ReactNode` | - | Icon on the left |
| `rightIcon` | `ReactNode` | - | Icon on the right |
| `disabled` | `boolean` | `false` | Disable the button |
| `onClick` | `function` | - | Click handler |

#### Variants

- **Primary**: Main action buttons (DJI blue gradient)
- **Secondary**: Secondary actions (outlined blue)
- **Success**: Positive actions (green gradient)
- **Warning**: Caution actions (orange gradient)
- **Danger**: Destructive actions (red gradient)
- **Ghost**: Subtle actions (transparent with border)
- **Link**: Navigation/text-only actions

#### Accessibility

- Full keyboard navigation support
- ARIA attributes for screen readers
- Focus indicators following DJI blue theme
- Proper disabled states
- Loading state announcements

#### Testing

Comprehensive test suite covering:
- Rendering with all variants and sizes
- User interactions (click, keyboard)
- Loading states and transitions
- Accessibility features
- Icon positioning
- Custom props forwarding

## Development Guidelines

### Adding New Components

1. Create component file in `/ui` directory
2. Create corresponding `.types.ts` file
3. Create comprehensive test file
4. Create Storybook stories
5. Update index.ts exports
6. Update this README

### Design Principles

1. **Consistency**: Follow DJI color palette and spacing scale
2. **Accessibility**: WCAG AA compliance minimum
3. **Performance**: Optimized for casino gaming context
4. **Maintainability**: Clear separation of concerns
5. **Testability**: Comprehensive test coverage

### Code Standards

- TypeScript for type safety
- Styled-components for theming
- React.forwardRef for ref forwarding
- Comprehensive prop interfaces
- JSDoc comments for documentation
- Storybook for component documentation

## Future Components

Planned components following the same design principles:

- [ ] Input (text, number, password variants)
- [ ] Card (game cards, info cards)
- [ ] Modal (confirmations, forms)
- [ ] Tooltip (help text, validation)
- [ ] Badge (status indicators)
- [ ] Progress (loading bars, game progress)
- [ ] Toggle (settings, preferences)
- [ ] Select (dropdowns, token selection)
- [ ] Slider (bet amounts, settings)
- [ ] Table (bet history, leaderboards)

## Integration with Casino App

These components are specifically designed for the MemeCoin Casino context:

- **Gaming Actions**: Bet placement, pool creation, withdrawals
- **Status Feedback**: Win/loss states, transaction progress
- **Accessibility**: Screen reader support for visually impaired users
- **Performance**: Optimized for real-time gaming interactions
- **Security**: Input validation and sanitization built-in
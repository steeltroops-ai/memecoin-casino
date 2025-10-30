import React from 'react';
import {
    Grid,
    GridItem,
    Flex,
    FlexItem,
    Container,
    Typography,
    Row,
    Column
} from './index';

export const LayoutDemo: React.FC = () => {
    return (
        <Container size="lg">
            <Typography variant="display1" align="center" gutterBottom>
                Responsive Layout System Demo
            </Typography>

            <Typography variant="h2" gutterBottom>
                Grid System
            </Typography>

            <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} gap="1.5rem">
                <GridItem>
                    <div style={{ padding: '1rem', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
                        <Typography variant="h4">Grid Item 1</Typography>
                        <Typography variant="body1">This is a responsive grid item.</Typography>
                    </div>
                </GridItem>
                <GridItem>
                    <div style={{ padding: '1rem', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
                        <Typography variant="h4">Grid Item 2</Typography>
                        <Typography variant="body1">This item adapts to screen size.</Typography>
                    </div>
                </GridItem>
                <GridItem colSpan={{ mobile: 1, desktop: 2 }}>
                    <div style={{ padding: '1rem', backgroundColor: '#e0e0e0', borderRadius: '8px' }}>
                        <Typography variant="h4">Wide Grid Item</Typography>
                        <Typography variant="body1">This item spans multiple columns on desktop.</Typography>
                    </div>
                </GridItem>
            </Grid>

            <Typography variant="h2" gutterBottom style={{ marginTop: '2rem' }}>
                Flex System
            </Typography>

            <Row gap="1rem" justifyContent="space-between">
                <FlexItem flex="1">
                    <div style={{ padding: '1rem', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
                        <Typography variant="h5">Flex Item 1</Typography>
                        <Typography variant="body2">Flexible width</Typography>
                    </div>
                </FlexItem>
                <FlexItem flex="2">
                    <div style={{ padding: '1rem', backgroundColor: '#e0e0e0', borderRadius: '8px' }}>
                        <Typography variant="h5">Flex Item 2</Typography>
                        <Typography variant="body2">Twice as wide</Typography>
                    </div>
                </FlexItem>
                <FlexItem flex="1">
                    <div style={{ padding: '1rem', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
                        <Typography variant="h5">Flex Item 3</Typography>
                        <Typography variant="body2">Flexible width</Typography>
                    </div>
                </FlexItem>
            </Row>

            <Typography variant="h2" gutterBottom style={{ marginTop: '2rem' }}>
                Typography System
            </Typography>

            <Column gap="1rem">
                <Typography variant="display1" color="accent">Display 1 - Large Title</Typography>
                <Typography variant="h1" color="primary">Heading 1 - Main Heading</Typography>
                <Typography variant="h2" color="secondary">Heading 2 - Section Heading</Typography>
                <Typography variant="body1">Body 1 - Regular paragraph text with good readability.</Typography>
                <Typography variant="body2" color="secondary">Body 2 - Smaller text for secondary information.</Typography>
                <Typography variant="caption" color="info">Caption - Small text for labels and metadata.</Typography>
                <Typography variant="overline" color="warning">OVERLINE - UPPERCASE LABELS</Typography>
            </Column>

            <Typography variant="h2" gutterBottom style={{ marginTop: '2rem' }}>
                Responsive Typography
            </Typography>

            <Typography variant="h1" fluid>
                This heading uses fluid typography that scales smoothly with screen size.
            </Typography>

            <Typography variant="body1" style={{ marginTop: '1rem' }}>
                The layout system includes responsive breakpoints, flexible grid and flex utilities,
                container components with max-width constraints, and a comprehensive typography system
                with both fluid and responsive scaling options.
            </Typography>
        </Container>
    );
};

export default LayoutDemo;
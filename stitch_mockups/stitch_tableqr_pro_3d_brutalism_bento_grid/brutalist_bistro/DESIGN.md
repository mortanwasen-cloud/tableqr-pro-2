---
name: Brutalist Bistro
colors:
  surface: '#0e131f'
  surface-dim: '#0e131f'
  surface-bright: '#343946'
  surface-container-lowest: '#090e1a'
  surface-container-low: '#161b28'
  surface-container: '#1a1f2c'
  surface-container-high: '#252a37'
  surface-container-highest: '#303542'
  on-surface: '#dee2f3'
  on-surface-variant: '#e6beb2'
  inverse-surface: '#dee2f3'
  inverse-on-surface: '#2b303d'
  outline: '#ac897e'
  outline-variant: '#5c4037'
  surface-tint: '#ffb59e'
  primary: '#ffb59e'
  on-primary: '#5e1700'
  primary-container: '#ff5717'
  on-primary-container: '#521300'
  inverse-primary: '#ad3300'
  secondary: '#fff9ef'
  on-secondary: '#3a3000'
  secondary-container: '#ffdb3c'
  on-secondary-container: '#725f00'
  tertiary: '#c4c6d1'
  on-tertiary: '#2d3039'
  tertiary-container: '#8e909b'
  on-tertiary-container: '#272a32'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdbd0'
  primary-fixed-dim: '#ffb59e'
  on-primary-fixed: '#3a0b00'
  on-primary-fixed-variant: '#842500'
  secondary-fixed: '#ffe16d'
  secondary-fixed-dim: '#e9c400'
  on-secondary-fixed: '#221b00'
  on-secondary-fixed-variant: '#544600'
  tertiary-fixed: '#e0e2ed'
  tertiary-fixed-dim: '#c4c6d1'
  on-tertiary-fixed: '#181b24'
  on-tertiary-fixed-variant: '#444650'
  background: '#0e131f'
  on-background: '#dee2f3'
  surface-variant: '#303542'
typography:
  display-xl:
    fontFamily: Space Grotesk
    fontSize: 72px
    fontWeight: '700'
    lineHeight: 72px
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-mono:
    fontFamily: Space Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  badge-sm:
    fontFamily: Space Mono
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
spacing:
  unit: 4px
  gutter: 24px
  margin: 32px
  container-max: 1280px
  bento-gap: 16px
---

## Brand & Style
The brand personality is industrial, raw, and high-end. It rejects traditional digital polish in favor of a "Digital Dining" aesthetic that feels heavy, structural, and tactile. The UI should evoke an emotional response of being in a high-contrast, premium workshop or an underground industrial kitchen.

The design system utilizes a **Neo-Brutalist** style infused with **Tactile** 3D elements. It features hard-edged borders, a high-contrast palette, and a "mechanical" depth. Every element should feel like a physical object placed on a pitch-black surface, utilizing thick borders and offset shadows to simulate physical height and pressable interaction.

## Colors
The palette is built on a "Pitch Charcoal" base to provide a void-like background that makes the bento surfaces pop.

- **Primary (Ember Orange):** Reserved for high-priority CTAs and critical status indicators. It is the heat of the "Bistro."
- **Secondary (Cyber Gold):** Used for highlighting specialized menu items, badges, and secondary actions.
- **Surface (Slate):** All container elements (bento boxes) use this dark, desaturated blue-gray to create subtle separation from the background.
- **Border (Slate-Silver):** A consistent 1.5px border is applied to all structural elements to reinforce the brutalist grid.

## Typography
The typography system relies on the tension between the expressive, geometric curves of **Space Grotesk** and the utilitarian precision of **Space Mono**.

Headlines should always be set with tight letter-spacing to enhance the "heavy" industrial feel. Use **Space Mono** for all technical data, prices, and status labels to evoke a receipt or technical manifest. **Inter** provides the necessary legibility for longer descriptions or ingredients lists where the quirkiness of the display fonts might become a distraction.

## Layout & Spacing
The design system follows a **Bento Grid** philosophy. Content is organized into modular "cells" of varying sizes that lock together into a cohesive rectangular block.

- **Grid Model:** Use a 12-column grid for desktop with 24px gutters.
- **Bento Logic:** Elements should span 3, 4, 6, or 12 columns.
- **Internal Padding:** Containers should use a consistent 24px or 32px padding to maintain an airy but structured look within the dense borders.
- **Mobile Reflow:** On mobile, the 12-column grid collapses to a 2-column grid. Bento cells that were side-by-side on desktop typically stack vertically, though small "square" cells can remain as a 2x2 grid.

## Elevation & Depth
This design system rejects blurred shadows. Depth is communicated through **Hard-Edge 3D Offsets**.

- **Surface Elevation:** Bento boxes use a 1.5px solid border (#262B38). They do not float; they sit on the background.
- **Tactile Depth:** Interactive elements (buttons, cards) use a solid, 100% opacity offset shadow that matches the border color or a darker shade of the element.
- **The "Press" Effect:** When an element is active or hovered, the shadow offset decreases (e.g., from 4px to 0px) and the element moves 4px down and to the right, simulating a physical button being pressed into the surface.

## Shapes
In line with the Neo-Brutalist aesthetic, the shape language is strictly **Sharp (0px)**. 

All containers, buttons, and input fields must have square corners. This reinforces the raw, architectural nature of the brand. Use hard vertical and horizontal lines only; avoid organic curves or large border radii. The only exception is the use of circular icons or circular avatars to provide a singular point of visual contrast against the rigid grid.

## Components
- **Buttons:** Rectangular with a 1.5px solid border. Primary buttons use Ember Orange with a black (Pitch Charcoal) 4px offset shadow. On click, the button shifts to cover the shadow.
- **Bento Cards:** Surfaces are Slate (#14171F) with a 1.5px border. Titles inside cards use Space Grotesk Bold.
- **Chips/Badges:** High-contrast backgrounds (Cyber Gold or Ember Orange) with black Space Mono text. No rounded corners.
- **Input Fields:** Pitch Charcoal background with a 1.5px Slate-Silver border. Focus state changes the border to Cyber Gold with a 2px thickness.
- **Lists:** Items are separated by 1.5px solid lines. Hover states should trigger a full-width background fill of the secondary color with black text.
- **Status Indicators:** Use "Industrial" symbols (e.g., [ ], +, !, >>) instead of soft icons to maintain the technical tone.
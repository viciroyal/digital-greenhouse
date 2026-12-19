# Practical advanced tools for ages 7–9

## Goal
Make the advanced garden settings easy for a child to understand and use, without creating a separate children's mode or removing the advanced capabilities.

Use this promise throughout: **Choose your plants. Learn what to do next. Grow with a grown-up.**

## What needs attention
The planner already starts with plain words, but its advanced controls still include PRO/AMATEUR labels, musical key letters, small icon-only tool buttons, and technical terms such as Soil Protocol and Scent Corridor. Several tool panels use very small text. Simplifying only their headings would leave the practical instructions difficult to use.

## 1. Make choices understandable
- Rename PRO/AMATEUR to **More garden choices / Simple garden choices**, with a short explanation of the three-plant and seven-plant plans.
- Keep plain words as the default. Keep music terminology available under an optional **Music & garden learning** section; children should not need musical knowledge to plant.
- In plain wording, show crop-group names instead of unexplained musical key letters.
- Give unfamiliar growing spaces short explanations, such as **Garden box** and **Covered garden — a large garden under a cover**.
- Keep current crop selection, multi-selection, climate matching and plan generation behavior intact.

## 2. Replace the tiny tool row with practical choices
Use large, labeled buttons with a picture or icon and a one-sentence explanation. Show one tool at a time, with a clear way back to the garden plan.

| Current tool | Child-facing title | Practical purpose |
| --- | --- | --- |
| Soil Protocol | Get the soil ready | Find out what your plants need to grow in. |
| Planting Calendar | When to plant | See when to start each plant. |
| Seed Starting | Start my seeds | Follow short steps to begin growing. |
| Custom Pairings | Choose plant neighbors | See which plants can grow together. |
| Scent Corridor | Plants that help with bugs | Explore helper plants without promising they stop every pest. |
| Hole Protocol | Plant a tree with a grown-up | Explain the steps, with digging and measurements marked for adult help. |
| Pro Suppliers | Get supplies with a grown-up | Keep shopping links and purchasing decisions together. |
| Modal Guide | Music & garden learning | Keep the musical reference optional. |

Preserve which tools are available for each growing space and expanded plan.

## 3. Simplify the instructions inside the tools
- Use readable body text, short sentences, numbered steps, and controls at least 44 pixels tall.
- Put the practical instruction first; place specialist explanations in expandable **More details** sections.
- For planting dates, show readable crop-by-crop planting windows before the detailed calendar. Distinguish sowing seeds indoors, planting seeds outside, and moving seedlings outside.
- Keep units and quantities accurate. Explain them rather than silently converting or changing formulas.
- Clearly label climate dates as estimates where appropriate; show **Ask a grown-up to check your planting date** rather than treating a state-based zone as exact local advice.
- Mark soil additives, concentrated mixtures, tree digging, medicinal plants, fungi identification, and purchases as **Grown-up help needed**. Do not present tasting unidentified plants or mushrooms as a children's activity.
- Preserve technical recipes and calculators, but put them inside the grown-up details rather than the child's first instruction.

## 4. Make the garden plan useful at a glance
- Give crop actions plain names: **Try another plant**, **Keep this plant**, and **Change this plant**.
- Explain season and climate warnings in plain language and keep their current protections. Put the seasonal override with grown-up controls.
- Present the existing two-week guidance as **What to do next**, with clear action wording and readable dates. Do not invent care schedules when the app has no supporting information.
- Keep printing, shopping, and technical settings together under **For grown-ups**. Preserve existing save/sign-in behavior.
- Update the User Guide to match the new names and explain where advanced details remain available.

## 5. Verify the experience
- Walk through the advanced planner and open every available tool on desktop and a 390-pixel-wide phone screen.
- Check labeled controls, readable instructions, returning to the plan, and the absence of overlap with Home, Help, the music player and bottom-left logos.
- Exercise switching between three-plant and seven-plant plans, crop changes, and optional musical terminology.
- Run the relevant existing garden logic tests and check the latest build results. Add small tests only for any new behavioral rules introduced by this work.

## Technical scope
Work in `src/pages/CropOracle.tsx`, the existing `src/components/crop-oracle/` panels, and the relevant User Guide sections. Use existing React state and tool availability checks; reuse shared presentation patterns where helpful. Preserve crop calculations, soil formulas, prices, the 10 × 10 flyer crop selections, stored data and sign-in behavior. No new data storage or external services are needed.

## Completion criteria
A child can identify an advanced tool without guessing an icon, understand its first instruction, and return to their garden plan. Adult-only details remain available but are clearly separated. The advanced planner retains its current capabilities and passes desktop, phone and relevant logic checks.

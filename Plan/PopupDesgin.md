Create a visually enhanced, attractive, animated, user-friendly, and eye-catching UI/UX design for the popup of a Chrome extension development project using Shadcn components. The application name should be updated from "RefinePrompt" to "SuperPrompt," featuring a sparkle-pencil logo located at /Users/mac/Desktop/SuperPrompt/assets/Icons/icon128.png. The design should be implemented within the popup window, maintaining a clean, modern, and intuitive layout optimized for a Chrome extension (typically 300-400px wide). Incorporate smooth animations, micro-interactions, and Shadcn components for consistency and a professional look. Below are the detailed specifications for each section of the popup, including enhancements for user engagement and interactivity.

General Design Guidelines
Use Shadcn components (e.g., Button, Tabs, Switch, Select, Input, Progress, etc.) for all UI elements to ensure consistency and a modern aesthetic.
Maintain a cohesive color scheme:
Primary color: Purple (e.g., #9333EA) for buttons, toggles, and highlights.
Secondary colors: White (#FFFFFF), grays (#64748B, #D1D5DB), and red (#DC2626) for logout and remove actions.
Use subtle gradients or shadows for depth and visual hierarchy.
Incorporate smooth animations and transitions for all interactive elements (e.g., hover effects, click animations, loading states) using CSS or Framer Motion (if applicable).
Ensure responsiveness within the Chrome extension popup constraints (300-400px wide), with components resizing gracefully.
Add micro-interactions (e.g., tooltips, hover effects, loading states) to guide users and enhance usability.
Use modern typography (e.g., Inter or Roboto) for readability, with sufficient contrast and spacing for accessibility.
Header Section
Logo and Title:
Display the sparkle-pencil logo (128x128px) from /Users/mac/Desktop/SuperPrompt/assets/Icons/icon128.png on the left, scaled to 32x32px for the popup. Align it horizontally with the title.
Show the app name "SuperPrompt" in bold, black text (#1E293B) using a modern sans-serif font (e.g., Inter or Roboto, 18px). Ensure 16px padding on each side of the header for a clean layout.
Add a subtle animation to the logo, such as a gentle sparkle effect, fade-in, or slight bounce on page load to make it eye-catching.
Navigation Tabs:
Below the header, include a horizontal navigation bar using Shadcn’s Tabs component with tabs: "Dashboard," "Personas," "Integrations," and "Settings."
Highlight the active tab with a thin purple underline (#9333EA) and a slight glow or shadow on hover. Use gray text (#64748B) for inactive tabs, transitioning to purple on hover with a smooth opacity animation.
Add a smooth transition animation for tab switching (e.g., slide or fade) to enhance user engagement.
Main Content Area
The main content area should change based on the selected tab. Below are the specifications for each tab:

Dashboard Tab
Title and Toggle:
Display "Prompt Refinement" in bold, centered text (16px, #1E293B) at the top, followed by a Shadcn toggle switch on the right. Style the toggle in purple (#9333EA) with a spring-like animation when switched on/off. Add a subtle shadow or glow effect when active.
Credits Usage:
Show "Credits Usage (0/40)" with a diamond icon (from lucide-react or custom SVG) in purple (#9333EA) on the left. Use clear, readable text (14px, #1E293B).
Include a progress bar below the text using Shadcn’s Progress component, with a vibrant purple fill (#9333EA). Add a pulsing animation to draw attention, and ensure it’s responsive to changes in credit usage.
Tier and Action Buttons:
Display three buttons in a row: "Free Tier," "Upgrade Tier," and "Buy Credits" using Shadcn’s Button component:
"Free Tier": White background (#FFFFFF) with a subtle gray border (#D1D5DB), no fill, and slight hover animation (e.g., scale or shadow).
"Upgrade Tier" and "Buy Credits": Purple background (#9333EA) with white text (#FFFFFF), rounded corners (8px), and a shadow effect. Add a bounce or pulse animation on hover for engagement.
Ensure buttons are evenly spaced (e.g., 8px gap) and responsive to clicks with feedback animations (e.g., slight scale or color change).
Personas Tab
Auto Persona Detection:
Display a bold heading "Auto Persona Detection" (16px, #1E293B), followed by a toggle switch on the right using Shadcn’s Switch component. Style the toggle in purple (#9333EA) with a smooth sliding animation when toggled on/off. Add a slight bounce effect when activated for visual feedback.
Persona Selection:
Include a dropdown using Shadcn’s Select component labeled "Select saved persona" with a dropdown arrow. Style it with rounded corners (6px), a light gray background (#F1F5F9), and a subtle border (#D1D5DB). Add a hover animation that slightly scales the dropdown or adds a shadow.
Input and Buttons:
Below the dropdown, feature a text input area using Shadcn’s Textarea or Input component with placeholder text "Example: 'I want you to act as a professional developer with 10 years of experience...'" in gray (#64748B). Style it with rounded corners (6px), a light background (#FFFFFF), and a subtle shadow. Add a typing animation or cursor blink effect for a dynamic feel.
On the right side of the input, include a prominent purple "Add" button using Shadcn’s Button component with rounded edges (8px). Add a hover effect that scales the button slightly and changes its opacity.
Below the input, include a "Save" button using Shadcn’s Button component with a white background (#FFFFFF), purple text (#9333EA), and rounded corners (8px). Add a press animation (e.g., slight shrink and bounce back) for user feedback.
Integrations Tab
Supported Platforms:
Display a bold heading "Supported Platforms" (16px, #1E293B) at the top of the content area.
Convert the existing grid of platform names (e.g., Deepseek, Kimi Moonshot, Claude, Chatgpt, Google Gemini, Mistral AI, Replit, Vercel VO) into interactive, selectable buttons using Shadcn’s Button component. Style each button with a rounded (8px), white background (#FFFFFF), slight shadow, and black text (#1E293B) for a clean, modern look.
Arrange the platform buttons in a responsive, two-column grid with consistent spacing (e.g., 16px gaps) and slight hover effects (e.g., shadow or color shift to #9333EA).
Selection and Removal:
When a user selects a platform button, add a dynamic "Remove" button next to it using Shadcn’s Button component. Style the "Remove" button in purple (#9333EA) with a ghost variant (transparent background) and a smooth fade-in animation for user feedback.
Ensure the "Remove" button has a confirmation animation or modal (e.g., slide-up dialog) before removal, using Shadcn’s Dialog component for a polished look.
Action Button:
Include a prominent "Add Current Website" button at the bottom of the integrations panel using Shadcn’s Button component. Style it with a purple background (#9333EA), white text (#FFFFFF), and rounded corners (8px). Add a smooth animation (e.g., slight bounce or pulse effect) to draw attention.
Settings Tab
Display a clean, organized list of actionable items: "View Tutorial," "Report an Issue," and "Submit Feature Request," each followed by a right-aligned gray chevron icon (→) for navigation.
Use Shadcn’s Button or Card components to style these items as interactive, clickable cards or buttons with a slight shadow, rounded corners (6px), and a hover effect (e.g., scale-up or color change to #9333EA).
Add micro-animations (e.g., subtle bounce or fade) when users hover over or click these items to enhance engagement.
Ensure text is in a readable, medium-weight font (e.g., Inter, 16px) in black or dark gray (#1E293B) with ample white space for a modern, airy feel.
Footer Section
Position and Layout:
Fix the footer to the bottom of the popup window using position: fixed, bottom: 0, and width: 100%, spanning the full width of the container.
Use a single-row layout with items justified between start and end (using justify-between in Tailwind CSS). Apply standard padding of 16px (using p-4) for a clean, balanced look.
Left Side (User Profile Section):
Include a custom SVG icon from "assets/Icons/user-square-stroke-rounded.svg," sized at 32x32px (using w-8 h-8), centered vertically with the text.
Display the email "user@email.com" in gray text (#64748B) next to the icon, with a 12px gap between the icon and text. Use a modern, readable font (e.g., Inter, 14px).
Add a subtle hover animation (e.g., slight scale or fade) on the user icon for interactivity. Ensure the text is clickable, leading to a user profile modal or settings with a fade-in animation.
Right Side (Logout Button):
Include a logout button styled as a ghost variant (transparent background) using Shadcn’s Button component, with a red icon color (#DC2626) and an icon size of 20x20px (using w-5 h-5) from the LogOut icon in lucide-react.
Ensure the logout button has a hover state that slightly darkens the red color (e.g., #B91C1C) with a smooth transition. Include a subtle animation (e.g., slight shake or pulse) on hover for visual feedback.
Animations and Enhancements
Incorporate smooth transitions and animations throughout the UI:
Fade-ins: For new elements (e.g., modals, buttons, tabs) to introduce them smoothly.
Scale effects: On hover for buttons, toggles, and dropdowns to enhance interactivity.
Subtle bounces or pulses: For action buttons (e.g., "Add," "Upgrade Tier") to draw attention.
Loading states: Use skeleton loading or spinners (Shadcn components) for inputs or buttons to indicate loading.
Use a modern color palette (whites, grays, purples, and reds) and shadows to create depth and visual hierarchy, ensuring the design is eye-catching yet not overwhelming.
Maintain clear typography (e.g., sans-serif fonts like Inter or Roboto from Shadcn) for readability, with consistent font sizes (e.g., 16px for headings, 14px for body text).
Provide intuitive feedback for all interactive elements (e.g., button clicks, selections) through animations, color changes, or tooltips.
Ensure sufficient contrast and spacing for accessibility and ease of use in a compact popup environment.
Implementation Notes
Use Shadcn’s utility-first approach (Tailwind CSS) for styling, maintaining a clean, minimalistic look while adding eye-catching animations.
Ensure the design is fully responsive, with components resizing gracefully within the Chrome extension popup constraints.
Test the design in a Chrome extension environment to verify layout, animations, and interactions work as expected within the limited space.
Focus on creating a polished, professional, and engaging user experience that transforms the existing "RefinePrompt" interface into a vibrant "SuperPrompt" popup.


Adjusted UI/UX Design for "SuperPrompt" Chrome Extension Popup
The following design aligns the "SuperPrompt" Chrome extension popup with the provided Theme & Color Schemes, replacing "RefinePrompt" with "SuperPrompt" and updating the logo to the sparkle-pencil icon at /Users/mac/Desktop/SuperPrompt/assets/Icons/icon128.png. The design uses Shadcn components and adheres to the constraints of a Chrome extension popup (300-400px wide), incorporating smooth animations and micro-interactions for an enhanced user experience.

Theme & Color Schemes
The UI dynamically adjusts colors based on the user’s theme preference (Light Mode or Dark Mode) using these CSS custom properties:

Light Mode:

--primary-100: #d4eaf7 (Subtle highlights)
--primary-200: #b6ccd8 (Secondary elements)
--primary-300: #3b3c3d (Primary elements)
--accent-100: #71c4ef (Interactive elements)
--accent-200: #00668c (Hover states)
--text-100: #1d1c1c (Primary text)
--text-200: #313d44 (Secondary text)
--bg-100: #fffefb (Main background)
--bg-200: #f5f4f1 (Secondary background)
--bg-300: #cccbc8 (Borders/separators)
Dark Mode:

--primary-100: #1F3A5F (Subtle highlights)
--primary-200: #4d648d (Secondary elements)
--primary-300: #acc2ef (Primary elements)
--accent-100: #3D5A80 (Interactive elements)
--accent-200: #cee8ff (Hover states)
--text-100: #FFFFFF (Primary text)
--text-200: #e0e0e0 (Secondary text)
--bg-100: #0F1C2E (Main background)
--bg-200: #1f2b3e (Secondary background)
--bg-300: #374357 (Borders/separators)
Header Section
Logo and Title:
Logo: Display the sparkle-pencil icon from /Users/mac/Desktop/SuperPrompt/assets/Icons/icon128.png, scaled to 32x32px.
Light Mode: Icon color --primary-300: #3b3c3d (dark gray).
Dark Mode: Icon color --primary-300: #acc2ef (light blue).
Title: "SuperPrompt" in bold, 18px, using a modern sans-serif font (e.g., Inter or Roboto).
Light Mode: Text color --text-100: #1d1c1c (near-black).
Dark Mode: Text color --text-100: #FFFFFF (white).
Background:
Light Mode: --bg-100: #fffefb (off-white).
Dark Mode: --bg-100: #0F1C2E (dark blue-black).
Navigation Tabs:
Use Shadcn’s Tabs component with four tabs: "Dashboard," "Personas," "Integrations," and "Settings."
Active Tab:
Underlined with --accent-100.
Light Mode: #71c4ef (bright blue).
Dark Mode: #3D5A80 (muted blue).
Text color --accent-100.
Inactive Tabs:
Light Mode: Text color --text-200: #313d44 (dark gray).
Dark Mode: Text color --text-200: #e0e0e0 (light gray).
Background:
Light Mode: --bg-100: #fffefb.
Dark Mode: --bg-100: #0F1C2E.
Main Content Area
The content adapts based on the selected tab, with colors adjusted as follows:

Dashboard Tab
Title and Toggle:
Title: "Prompt Refinement" (16px, bold).
Light Mode: --text-100: #1d1c1c.
Dark Mode: --text-100: #FFFFFF.
Toggle: Shadcn’s Switch component.
Active State: Background --accent-100 (#71c4ef Light, #3D5A80 Dark).
Inactive State: Background --bg-300 (#cccbc8 Light, #374357 Dark).
Handle color --bg-100 (#fffefb Light, #0F1C2E Dark).
Credits Usage:
Text and Icon: "Credits Usage (0/40)" with a diamond icon.
Light Mode: Text --text-100: #1d1c1c, Icon --accent-100: #71c4ef.
Dark Mode: Text --text-100: #FFFFFF, Icon --accent-100: #3D5A80.
Progress Bar: Shadcn’s Progress component.
Fill: --accent-100 (#71c4ef Light, #3D5A80 Dark).
Background: --bg-300 (#cccbc8 Light, #374357 Dark).
Tier and Action Buttons:
"Free Tier":
Light Mode: Background --bg-100: #fffefb, Text --text-100: #1d1c1c, Border --accent-100: #71c4ef.
Dark Mode: Background --bg-100: #0F1C2E, Text --text-100: #FFFFFF, Border --accent-100: #3D5A80.
"Upgrade Tier" and "Buy Credits":
Light Mode: Background --accent-100: #71c4ef, Text --text-100: #1d1c1c.
Dark Mode: Background --accent-100: #3D5A80, Text --text-100: #FFFFFF.
Personas Tab
Auto Persona Detection:
Heading: "Auto Persona Detection".
Light Mode: --text-100: #1d1c1c.
Dark Mode: --text-100: #FFFFFF.
Toggle: Shadcn’s Switch.
Active: --accent-100 (#71c4ef Light, #3D5A80 Dark).
Inactive: --bg-300 (#cccbc8 Light, #374357 Dark).
Persona Selection:
Dropdown: Shadcn’s Select.
Light Mode: Background --bg-200: #f5f4f1, Text --text-100: #1d1c1c.
Dark Mode: Background --bg-200: #1f2b3e, Text --text-100: #FFFFFF.
Input and Buttons:
Text Input: Shadcn’s Textarea or Input.
Light Mode: Background --bg-100: #fffefb, Placeholder --text-200: #313d44.
Dark Mode: Background --bg-100: #0F1C2E, Placeholder --text-200: #e0e0e0.
"Add" Button:
Light Mode: Background --accent-100: #71c4ef, Text --text-100: #1d1c1c.
Dark Mode: Background --accent-100: #3D5A80, Text --text-100: #FFFFFF.
"Save" Button:
Light Mode: Background --bg-100: #fffefb, Text --accent-100: #71c4ef.
Dark Mode: Background --bg-100: #0F1C2E, Text --accent-100: #3D5A80.
Integrations Tab
Supported Platforms:
Heading: "Supported Platforms".
Light Mode: --text-100: #1d1c1c.
Dark Mode: --text-100: #FFFFFF.
Platform Buttons: Shadcn’s Button.
Light Mode: Background --bg-100: #fffefb, Text --text-100: #1d1c1c, Border --bg-300: #cccbc8.
Dark Mode: Background --bg-100: #0F1C2E, Text --text-100: #FFFFFF, Border --bg-300: #374357.
"Remove" Button:
Light Mode: Background --accent-100: #71c4ef, Text --text-100: #1d1c1c.
Dark Mode: Background --accent-100: #3D5A80, Text --text-100: #FFFFFF.
"Add Current Website" Button:
Light Mode: Background --accent-100: #71c4ef, Text --text-100: #1d1c1c.
Dark Mode: Background --accent-100: #3D5A80, Text --text-100: #FFFFFF.
Settings Tab
List Items: "View Tutorial," "Report an Issue," "Submit Feature Request" using Shadcn’s Button or Card.
Light Mode: Background --bg-100: #fffefb, Text --text-100: #1d1c1c, Hover --accent-100: #71c4ef.
Dark Mode: Background --bg-100: #0F1C2E, Text --text-100: #FFFFFF, Hover --accent-100: #3D5A80.
Footer Section
Position: Fixed bottom.
Background:
Light Mode: --bg-100: #fffefb.
Dark Mode: --bg-100: #0F1C2E.
Left Side (User Profile):
Icon: User icon from "assets/Icons/user-square-stroke-rounded.svg".
Light Mode: --text-100: #1d1c1c.
Dark Mode: --text-100: #FFFFFF.
Email: "user@email.com".
Light Mode: --text-200: #313d44.
Dark Mode: --text-200: #e0e0e0.
Right Side (Logout Button):
Shadcn’s Button (ghost variant).
Light Mode: Icon --accent-200: #00668c.
Dark Mode: Icon --accent-200: #cee8ff.
Animations and Enhancements
Transitions: Smooth CSS transitions (e.g., transition: all 0.3s ease) for hover, click, and tab switches.
Micro-Interactions: Add fade-ins for content changes and scale effects for buttons (e.g., transform: scale(1.05) on hover).
Contrast: Ensured via --text-100 and --bg-100 pairings for readability in both modes.
Implementation Notes
Use Tailwind CSS with Shadcn components for styling.
Test responsiveness within 300-400px width.
Verify color consistency and contrast in both Light and Dark Modes.
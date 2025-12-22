# Data Model: Documentation UI/UX Upgrade

**Feature**: 001-doc-ux-upgrade
**Created**: 2025-12-21

## Documentation Navigation Structure

### NavigationItem
- **id**: string (unique identifier for the navigation item)
- **label**: string (display text for the navigation item)
- **href**: string (URL path to the target page)
- **children**: array<NavigationItem> (sub-items in the navigation tree)
- **collapsed**: boolean (whether the section is collapsed by default)
- **type**: string (type of navigation item: 'category', 'doc', 'link', etc.)

### Sidebar
- **name**: string (identifier for the sidebar)
- **items**: array<NavigationItem> (collection of navigation items)
- **autoCollapse**: boolean (whether to automatically collapse other sections)

### Breadcrumb
- **items**: array<{label: string, href: string}> (ordered list of navigation path)
- **current**: string (current page title)

## UI Component Structure

### ThemeConfig
- **colorMode**: {defaultMode: string, disableSwitch: boolean, respectPrefersColorScheme: boolean}
- **navbar**: {title: string, logo: {alt: string, src: string}, items: array<object>}
- **footer**: {style: string, links: array<object>, copyright: string}
- **prism**: {theme: object, darkTheme: object, defaultLanguage: string}

### TypographySettings
- **fontFamily**: string (primary font family)
- **heading**: {fontFamily: string, fontWeight: number, lineHeight: number}
- **body**: {fontSize: string, lineHeight: number, fontWeight: number}
- **code**: {fontSize: string, fontFamily: string, backgroundColor: string}

### ColorPalette
- **primary**: {50: string, 100: string, 200: string, 300: string, 400: string, 500: string, 600: string, 700: string, 800: string, 900: string}
- **secondary**: {50: string, 100: string, 200: string, 300: string, 400: string, 500: string, 600: string, 700: string, 800: string, 900: string}
- **success**: string (color for success states)
- **warning**: string (color for warning states)
- **error**: string (color for error states)
- **text**: {primary: string, secondary: string, disabled: string}
- **background**: {default: string, paper: string, level1: string, level2: string}

## Content Presentation Elements

### DocPage
- **id**: string (unique document identifier)
- **title**: string (document title)
- **sidebar**: string (name of associated sidebar)
- **toc**: {minHeadingLevel: number, maxHeadingLevel: number}
- **pagination**: {previous: {title: string, permalink: string}, next: {title: string, permalink: string}}

### CodeBlock
- **children**: string (code content)
- **className**: string (language identifier)
- **title**: string (optional file name)
- **metastring**: string (additional metadata)
- **showCopyButton**: boolean (whether to show copy button)

### Admonition (Note/Tip/Warning Blocks)
- **type**: string ('note', 'tip', 'info', 'caution', 'danger')
- **title**: string (optional custom title)
- **children**: string (content of the admonition)

## Responsive Design Configuration

### Breakpoints
- **mobile**: number (breakpoint for mobile devices in pixels)
- **tablet**: number (breakpoint for tablet devices in pixels)
- **desktop**: number (breakpoint for desktop devices in pixels)

### ResponsiveSettings
- **sidebarWidth**: {mobile: number, tablet: number, desktop: number}
- **contentPadding**: {mobile: string, tablet: string, desktop: string}
- **fontSizes**: {mobile: string, tablet: string, desktop: string}
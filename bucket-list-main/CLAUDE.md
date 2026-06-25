# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Bucket List** is a lightweight, vanilla JavaScript web application for tracking personal life goals. It uses LocalStorage for persistence and Tailwind CSS for styling. There are no build tools, transpilers, or external dependencies—just plain HTML, CSS, and JavaScript.

## Running the Project

### Quick Start (Recommended)
```powershell
# Open index.html directly in a browser
# Option 1: Double-click index.html in File Explorer
# Option 2: In VS Code, right-click index.html → "Open with Live Server"
```

### Using Python HTTP Server
```powershell
python -m http.server 8000
# Then open http://localhost:8000 in browser
```

### Verification
- Open http://localhost:8000 (or file:///path/to/index.html)
- Verify the page loads with header, statistics box, input form, and filter buttons
- Test adding a new bucket list item, toggling completion, editing, and deleting
- Verify data persists after refresh (LocalStorage)

## Architecture

### Core Principle: Separation of Concerns

The codebase splits into two modules with clear responsibilities:

#### **js/storage.js** — Data Layer (Singleton Pattern)
- **Purpose**: All LocalStorage operations and business logic
- **Pattern**: Plain object singleton (`BucketStorage`)
- **Responsibilities**:
  - Load/save data from browser LocalStorage
  - CRUD operations (add, update, delete items)
  - State mutations (toggle completion, track timestamps)
  - Filtering and aggregation (stats, filtered lists)
- **No UI concerns**: Storage module has zero knowledge of DOM or rendering

**Key Methods**:
- `load()` — Fetch all items from LocalStorage
- `save(bucketList)` — Persist to LocalStorage
- `addItem(title)` — Create item with auto-generated ID and timestamps
- `toggleComplete(id)` — Mark item complete and record `completedAt`
- `getStats()` — Return aggregated stats (total, completed, completion rate)
- `getFilteredList(filter)` — Return filtered view ('all', 'active', 'completed')

#### **js/app.js** — Presentation Layer (Class-Based)
- **Purpose**: UI rendering, event handling, user interaction
- **Pattern**: Class `BucketListApp` instantiated on DOM ready
- **Responsibilities**:
  - Cache DOM elements at init time
  - Bind event listeners to form, buttons, filters
  - Render HTML from data (one-way data flow)
  - Handle user actions (add, edit, delete, toggle, filter)
  - Call Storage methods and re-render on state change

**Key Methods**:
- `init()` → `cacheElements()` → `bindEvents()` → `render()` (startup sequence)
- `handleAdd(e)` — Form submission → storage → render
- `handleToggle(id)`, `handleFilter(e)`, `handleDelete(id, title)` — Event handlers
- `render()` — Main re-render: update stats, filter data, build HTML, update DOM
- `createBucketItemHTML(item)` — Generate single item markup (escape HTML to prevent XSS)

### Data Model

```javascript
{
  id: "1730880000000",              // Timestamp-based unique ID
  title: "Learn Rust",              // Goal title
  completed: false,                  // Completion state
  createdAt: "2025-06-11T...",      // ISO 8601 timestamp
  completedAt: null                  // Null until completed, then ISO timestamp
}
```

### Render Flow

```
User Action (e.g., click "Add")
        ↓
Event Handler (handleAdd)
        ↓
Mutation via BucketStorage
        ↓
Call app.render()
        ↓
updateStats() → getStats() from Storage
        ↓
getFilteredList() from Storage based on currentFilter
        ↓
createBucketItemHTML() × N items
        ↓
innerHTML update to #bucketListContainer
        ↓
Show/hide #emptyState
```

## File Organization

| File | Purpose |
|------|---------|
| `index.html` | Markup + Tailwind CDN + modal structure |
| `js/storage.js` | Singleton data module (no DOM dependencies) |
| `js/app.js` | BucketListApp class (rendering + events) |
| `css/styles.css` | Custom CSS for animations, responsive tweaks, dark mode |

## Key Patterns & Conventions

### Input Sanitization
All user input passed to DOM is escaped via `escapeHtml()` method to prevent XSS. This is critical in:
- `createBucketItemHTML()` when building item title HTML
- Modal edit callbacks where title is inserted into onclick handlers

### State Timestamps
- Use `Date.now().toString()` for IDs (simple, collision-resistant for single-user app)
- Use `new Date().toISOString()` for `createdAt` and `completedAt` (human-readable, ISO standard)
- Display dates as locale-formatted strings: `new Date(item.createdAt).toLocaleDateString('ko-KR')`

### Filter States
Three filter modes:
- `'all'` — Show all items
- `'active'` — Show only incomplete items
- `'completed'` — Show only completed items

Current filter is stored in `app.currentFilter` and persists only during page session (not in LocalStorage).

### Event Binding
- Form submit, filter buttons, and cancel button bound in `bindEvents()`
- Item buttons (edit, delete, toggle) use inline `onclick` attributes in generated HTML
- This is acceptable for a simple app; consider event delegation for scale

### Error Handling
- Storage methods wrap `JSON.parse()` in try-catch to handle corrupted LocalStorage gracefully
- Form submission validates input (`trim()`, required check) before storage call
- Delete requires user confirmation via `confirm()` dialog

## Styling & Responsive Design

### Tailwind CSS (CDN)
Primary styling comes from Tailwind utility classes in HTML. Custom CSS in `styles.css` adds:
- Animation keyframes (slideIn, fadeIn, scaleIn)
- Filter button active state
- Scrollbar styling
- Mobile media query adjustments (< 640px)
- Dark mode support via `@media (prefers-color-scheme: dark)`

### Breakpoints
- **Mobile** (< 640px): Stack buttons, simplify layout
- **Tablet** (640px–1024px): Default Tailwind responsive behavior
- **Desktop** (≥ 1024px): Full-width centered container

## Extending the Codebase

### Adding a New Feature

**Example: Deadline Support**

1. **Update data model** (`storage.js`):
   ```javascript
   // In addItem():
   deadline: null  // New field
   ```

2. **Add Storage method** (`storage.js`):
   ```javascript
   setDeadline(id, date) {
     const bucketList = this.load();
     const index = bucketList.findIndex(item => item.id === id);
     if (index !== -1) {
       bucketList[index].deadline = date;
       this.save(bucketList);
       return true;
     }
     return false;
   }
   ```

3. **Update UI** (`app.js`):
   - Add deadline input to edit modal
   - Update `createBucketItemHTML()` to display deadline
   - Add handler method (e.g., `handleSetDeadline(id, date)`)
   - Bind the handler in `bindEvents()`

4. **Test**: Add item, set deadline, verify it persists after refresh

### Modifying Styling

- For Tailwind changes: edit class names directly in `index.html`
- For custom animations or dark mode tweaks: add rules to `css/styles.css`
- Test on mobile, tablet, and desktop

## Common Gotchas

1. **localStorage Quota**: App stores all items in a single string. Very large lists (thousands of items) may hit 5MB browser limit.
2. **No Undo**: Deletes are permanent. Consider adding an undo feature if needed.
3. **Date Parsing**: Dates are ISO strings; always parse with `new Date(isoString)` to avoid timezone issues.
4. **Form Binding**: Inline `onclick` handlers in generated HTML mean each item re-renders with updated handlers on every state change (inefficient for thousands of items, fine for typical use).

## Testing Strategy

Since there are no unit tests or test runner, verify manually:

1. **Add item**: Input text → click Add → item appears in list
2. **Filter**: Click "진행중" → only incomplete items show; click "완료" → only complete items show
3. **Toggle**: Click checkbox → item grays out and gets checkmark; click again → item returns to normal
4. **Edit**: Click "수정" → modal opens with current text → edit text → click "저장" → item updates
5. **Delete**: Click "삭제" → confirm dialog → item removed from list
6. **Persistence**: Add items → refresh page → items still there
7. **Empty state**: Delete all items → "아직 버킷 리스트가 없습니다." message appears
8. **Stats**: Verify totalCount, completedCount, progressCount, and completionRate update correctly
9. **Mobile**: Resize browser to < 640px width → layout should adjust

## Performance Notes

- Re-renders entire list on every state change (simple, acceptable for typical list sizes)
- No virtual scrolling or lazy loading (not needed for typical bucket list sizes)
- LocalStorage I/O is synchronous and fast for small datasets
- No network calls or async operations

---

**Last Updated**: 2026-06-11

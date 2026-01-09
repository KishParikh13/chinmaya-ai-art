# Project Rules for AI Illustration Sandbox

## Automatic Documentation Updates

When working in this project directory, Claude must follow these rules:

### 1. Progress Tracking
After completing ANY meaningful work:

1. **Update `todo.md`**:
   - Mark completed items with `[x]`
   - Update section status (⬜ Not Started → ⏳ In Progress → ✅ Complete)
   - Update "Current Status" section at top
   - Add notes about additional changes or deviations from plan

2. **Update `plan.md`**:
   - Update "Current Implementation Status" section
   - Move items from "In Progress/Next Steps" to "Completed"
   - Update progress percentages
   - Update "Last Updated" timestamp

3. **Update `CHANGELOG.md`**:
   - Add entry with date, time, and description
   - List all changes made (files created/modified/deleted)
   - Include verification status:
     - `✅ Verified by User` - User explicitly confirmed it works
     - `✅ Tested` - Automated tests or manual testing performed
     - `⏳ Pending Verification` - Not yet verified
     - `⚠️ Unverified` - Skipped verification
   - Add any important notes or decisions made

### 2. Changelog Format

```markdown
## [Date] - [Time] - [Brief Description]

**Status**: ✅ Verified by User | ✅ Tested | ⏳ Pending Verification | ⚠️ Unverified

**Changes**:
- Created/Modified/Deleted: `file/path.ext`
- Description of what changed

**Notes**:
- Any important context, decisions, or follow-up items
```

### 3. When to Update

Update documentation after:
- ✅ Creating new files or directories
- ✅ Completing a feature or component
- ✅ Making significant changes to existing code
- ✅ Fixing bugs or issues
- ✅ Installing new dependencies
- ✅ Configuration changes
- ✅ Completing todo list sections

Do NOT update for:
- ❌ Reading files
- ❌ Searching/exploring codebase
- ❌ Minor typo fixes
- ❌ Formatting-only changes

### 4. Workflow

1. Complete the work
2. Update `CHANGELOG.md` first (capture all details)
3. Update `todo.md` (mark completed items)
4. Update `plan.md` (update status section)
5. Confirm all three files are synchronized

### 5. Version Milestones

When a major phase is complete:
- Add a version header in CHANGELOG (e.g., `# v0.1.0 - Phase 1 Complete`)
- Update plan.md with phase completion status
- Create summary of what was accomplished

## Important Notes

- Always use relative dates and clear timestamps
- Be specific about what was verified vs. unverified
- Link to relevant sections in plan.md and todo.md when appropriate
- Keep changelog entries concise but informative
- Group related changes together in a single entry

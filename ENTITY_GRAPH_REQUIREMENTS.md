# Entity Graph - Requirements Document

## Overview
A visual entity relationship graph for compliance officers to understand, analyze, and manage the connections between Use Cases, Models, Vendors, Risks, Controls, Evidence, and Users.

**Target Users:** Compliance Officers
**Scale:** 200+ entities
**Performance Budget:** <8s load time
**Platform:** Desktop only

---

## 1. Core Visualization

### Entity Types
| Entity | Icon (Lucide) | Description |
|--------|---------------|-------------|
| Use Case | `folder-tree` | Container for models and compliance work |
| Model | `list` | AI/ML models being governed |
| Vendor | `building` | Third-party providers |
| Risk | `alert-triangle` | Identified risks |
| Control | `shield` | Mitigating controls |
| Evidence | `file-text` | Supporting documentation |
| User | `user` | Entity owners/assignees |

### Relationship Types
- `depends on` - Model depends on Vendor
- `mitigates` - Control mitigates Risk
- `evidences` - File evidences Control
- `owns` - User owns Model/Use Case

### Visual Properties
- **Node icons:** Lucide icons per entity type
- **Edge labels:** Show relationship type on lines
- **Tooltips on hover:** Most important info (name, type, status, owner)
- **Placeholder nodes:** Show during lazy loading
- **Smooth animations:** Slower, polished transitions
- **Zoom range:** Allow zoom out to view all cards

---

## 2. Interaction Model

### View Modes
| Mode | Behavior |
|------|----------|
| **Read-only (default)** | View and explore only |
| **Edit mode** | Toggle via "Edit" button, enables CRUD |
| **Requires Save** | Changes need explicit "Save" button |

### Node Interactions
| Action | Result |
|--------|--------|
| Click node | Opens VerifyWise sidebar with entity details |
| Right-click node | Context menu: "View details", "Show connections", "Edit" |
| Click A, Ctrl+click B | Highlight shortest path between them |
| Click cluster (Use Case) | Expand to show child Models, Risks, Controls |
| Shift+click / lasso | Multi-select for bulk actions |

### Bulk Actions (Multi-select)
- Assign owner
- Change status
- Add to group
- Export selected

---

## 3. Smart Query Builder

### Query Flow
```
"Show me" → [entity type] → [condition] → [attribute]
```

### Entity Types
- all models
- all vendors
- all risks
- all controls
- all use cases
- all evidence

### Conditions
- with
- without
- where

### Attributes
- risk assessment
- owner
- evidence
- control
- high severity
- overdue
- pending review

### Example Queries
- "Show me all models without risk assessment"
- "Show me all vendors with high severity risks"
- "Show me all controls without evidence"
- "Show me all use cases where overdue"

---

## 4. Gap Detection

### Configuration
- **Per-user settings** - Each user saves their own rules
- **In-page Settings panel** - Configure on the same page
- **Framework context** - Different rules for EU AI Act vs ISO 42001 vs NIST

### Completeness Rules (Configurable per entity type)
| Entity | Default Requirements |
|--------|---------------------|
| Model | ≥1 risk, ≥1 control, ≥1 owner |
| Risk | ≥1 control, severity rating |
| Control | ≥1 evidence |
| Vendor | risk assessment, owner |

### Gap Severity Mapping (Configurable)
| Gap Type | Default Severity |
|----------|------------------|
| Missing risk assessment | Critical |
| Missing control | Critical |
| Missing evidence | Warning |
| Missing owner | Warning |
| Missing optional fields | Info |

### Gap Age Visualization
- **Color gradient:** Node border fades yellow → orange → red over time
- **Days badge:** Show on hover in sidebar

### Gap Detection Library
Pre-built templates users can select and confirm:
- **Strict (Audit-ready)** - All fields required
- **Standard** - Core fields required
- **Minimal** - Only critical gaps flagged

---

## 5. Impact Analysis

### Features
| Feature | Behavior |
|---------|----------|
| Click for impact | Click entity → highlight all connected entities |
| Impact simulation | "What if" mode - simulate removal, show cascade |
| Risk propagation | If vendor risk increases, connected models auto-flag |
| Bidirectional | Propagates up and down with configurable depth |
| Compliance paths | Model → Control → Framework Article trace |

### Propagation Settings (Configurable)
- Enable/disable propagation
- Set propagation depth (e.g., 2 levels up/down)

---

## 6. Views & Filters

### Saved Views
- User saves filtered views with custom names
- Restore last view when returning to page

### Filter Options
| Filter | Description |
|--------|-------------|
| Relationship type | Toggle visibility (owns, mitigates, etc.) |
| Risk heat overlay | Color nodes by risk level |
| Owner filter | Show only entities owned by specific user |
| Status filter | Pending review, overdue, compliant |
| Regulatory tags | Filter by framework (EU AI Act, ISO 42001) |

### Navigation
- **Mini-map** - For navigation in large graphs
- **Layout modes** - Hierarchical, force-directed, circular
- **Remember position** - Restore last zoom/pan when returning

---

## 7. Compliance-Specific Features

### Audit & Accountability
| Feature | Details | API Required |
|---------|---------|--------------|
| Change audit trail | Show who created/modified (hover edge) | Check API |
| Attestation status | Green checkmark for attested entities | Check API |
| Review due dates | Calendar icon with date | Yes |

### Evidence & Documentation
| Feature | Details |
|---------|---------|
| Evidence freshness | Show last upload date, warn if stale |
| Evidence count | Show number of files on control nodes |
| Remediation status | Show progress on fixing issues |

### Third-Party Context
| Feature | Details | API Required |
|---------|---------|--------------|
| Internal vs External | Different visual for vendors vs internal | Visual only |
| Vendor tier | Show criticality tier (Tier 1-3) | Check API |

### Temporal Indicators
| Feature | Visual |
|---------|--------|
| Upcoming deadlines (14/30 days) | Highlight/badge |
| Overdue items | Different color/style from upcoming |

---

## 8. Empty State & Error Handling

### Empty State
- Illustration with examples
- Message: "Add use cases or frameworks to get started"
- Quick action buttons

### Error Handling
- Failed entity loads: Skip silently
- Show placeholder nodes during loading
- Progress bar for initial load

---

## 9. Annotations

### Persistent Notes
- Save to database
- Restore when user returns
- Attach to nodes without editing entity
- For team discussions and exploration

---

## 10. Settings Panel (In-Page)

### Sections
| Section | Options |
|---------|---------|
| Gap detection rules | Per-entity completeness requirements |
| Gap severity mapping | Severity for each gap type |
| Propagation settings | Enable/disable, set depth |
| Default layout | User preference |
| Gap detection library | Select from templates |
| Regulatory tag visibility | Show/hide regulation badges |

---

## 11. Deferred Features (Todo List)

### For Later Implementation
| Feature | Priority | Notes |
|---------|----------|-------|
| Real-time updates | Medium | Live sync when others make changes |
| Grouping preference | Medium | Group by Use Case/Framework/Owner |
| Export formats | Medium | PDF, PNG, SVG, JSON |
| Shareable URLs | Medium | Encode view state + settings |
| Offline capability | Low | Cache data for offline use |
| Node size meaning | Low | Size = connections or risk level |
| First-time onboarding | Low | Tooltip tour for new users |
| Undo/redo in edit mode | Medium | Safety net for changes |
| Comparison mode | Low | Historical diff view |
| Annotation layer | Medium | Sticky notes on nodes |
| Quick actions bar | Medium | Floating bar when nodes selected |
| Audit log integration | Medium | See recent changes per entity |

---

## 12. Technical Notes

### Components
- Use VerifyWise components throughout
- Sidebar: Use existing VerifyWise sidebar component
- Icons: Lucide icons only
- Styling: Follow VerifyWise design system

### API Checks Required
Before implementation, verify API support for:
- [ ] Change audit trail (who modified relationships)
- [ ] Attestation status
- [ ] Vendor tier/criticality
- [ ] Review due dates
- [ ] Remediation status

### Performance
- Lazy loading for 200+ entities
- Read-only until everything loads
- Progress bar during load
- <8 second target load time

---

## 13. Implementation Phases

### Phase 1: Core Graph
- Basic visualization with all entity types
- Node click → sidebar
- Zoom, pan, mini-map
- Read-only mode

### Phase 2: Interaction
- Edit mode with save
- Context menu
- Path highlighting
- Cluster expand/collapse
- Multi-select + bulk actions

### Phase 3: Query & Filters
- Smart query builder
- Saved views
- Relationship filters
- Risk heat overlay

### Phase 4: Gap Detection
- Configurable rules
- Gap severity mapping
- Gap age visualization
- Gap detection library

### Phase 5: Impact Analysis
- Click for impact
- Risk propagation
- Compliance paths
- Bidirectional propagation

### Phase 6: Compliance Features
- Review dates
- Evidence freshness
- Vendor tiers
- Deadline indicators
- Annotations

### Phase 7: Polish
- Deferred features from todo list
- Performance optimization
- Edge cases

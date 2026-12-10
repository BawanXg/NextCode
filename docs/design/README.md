# FreshTrack design diagrams

These are the design diagrams from our Part A report (section 5 and 6).

| Figure | File | What it shows |
|---|---|---|
| 1 | [fig1-use-case-diagram.png](fig1-use-case-diagram.png) | Use cases for each actor, labelled with their user story (US-01 to US-08) |
| 2 | [fig2-sequence-add-product.png](fig2-sequence-add-product.png) | Sequence 1: adding a food product (US-01) |
| 3 | [fig3-sequence-update-quantity.png](fig3-sequence-update-quantity.png) | Sequence 2: updating a product quantity (US-06) |
| 4 | [fig4-sequence-expiry-notifications.png](fig4-sequence-expiry-notifications.png) | Sequence 3: expiry notifications (US-04) |
| 5 | [fig5-state-machine-food-product.png](fig5-state-machine-food-product.png) | State machine for a food product record |
| 6 | [fig6-domain-class-diagram.png](fig6-domain-class-diagram.png) | Domain class diagram: main concepts, inheritance and multiplicities |
| 7 | [fig7-design-class-diagram.png](fig7-design-class-diagram.png) | Design-level class diagram: views, controllers, repository and their operations |
| 8 | [fig8-mvc-architecture.png](fig8-mvc-architecture.png) | Layered MVC architecture |

## Changes from the Part A report

All eight figures were redrawn so they are easier to read and use standard UML notation.
Their content is the same as in the report: the same actors, use cases, names, messages, numbering,
states, transitions, attributes, operations, multiplicities and labels. What changed:

- **Figure 1:** actors drawn as stick figures, and actors are joined to their use cases with plain lines
  instead of arrows.
- **Figures 2 to 4:** laid out as standard sequence diagrams with lifelines, so messages read top to bottom
  in number order. Replies are dashed and the error path is shown in an `alt` fragment.
- **Figure 5:** the same states and transitions laid out with straight lines; final states use the standard
  UML bullseye.
- **Figure 6:** plain UML class boxes. The inheritance triangle now points to `User`, the parent class
  (it was reversed in the report).
- **Figure 7:** plain UML class boxes with left-aligned members. A solid line with an open arrow means a
  controller holds a reference to the repository; a dashed line means one class calls another.
- **Figure 8:** layers stacked from top to bottom so the arrows no longer cross the layer titles.

## Design vs implementation

The diagrams were drawn before the code. As section 5.5 of the report asks, these are the places where
the implementation differs from the design:

| Design | Implementation |
|---|---|
| `StoreEmployee`, `StoreManager` and `SystemAdministrator` are subclasses of `User` | One `users` table with a `role` column: `employee`, `manager` or `admin` |
| An `Inventory` class with store name and location | No inventory table; each installation holds one shop's inventory |
| `ExpiryAlert` and `InventoryReport` are stored records | Alerts and reports are calculated when requested and are not stored |
| No stock history | A `stock_movements` table records every quantity change with its reason, user and date |
| `ProductController`, `ProductRepository` and other controller and repository classes | Express route modules in `server/src/routes/` that run SQL queries directly |
| `quantity: Integer` | Decimal quantities with a unit, for example 3.5 kg |

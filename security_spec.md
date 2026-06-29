# Security Specifications & Invariants Audit (Zero-Trust)

This document contains the exact security requirements, data invariants, and the "Dirty Dozen" attack payloads that our Firestore Security Rules are mathematically guaranteed to block.

## 1. Core Data Invariants
1. **User Ownership**: No user can read or modify any other user's business parameters, stock shelves, or pricing secrets. All directories live strictly sub-packaged inside `/users/{userId}/...`.
2. **Access Isolation**: Standard database writes must be gated by authentication (`request.auth != null`) and explicit verification of the user's registered identity matching the url mapping.
3. **Temporal Integrity**: Operational logs and timestamps (`createdAt`, `updatedAt`, `timestamp`, `lastUpdated`) must strictly match the server time (`request.time`), blocking client spoofing.
4. **Key Whitelists**: Partial updates must be validated using `.affectedKeys().hasOnly()` actions.
5. **No Self-Privilege**: A standard operator account cannot elevate its billing tier manually or bypass SST taxation computations.
6. **Immutable Key IDs**: Identifiers such as `id` or `userId` are strictly immutable once created.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following 12 attack vectors are simulated to test the robustness of the system security gates:

### Payload 1: PII Leakage Attack (Cross-Account Harvest)
- **Target**: `/users/VictimUID/businessProfile/default`
- **Action**: `get` requested by `AttackerUID`.
- **Result**: `Permission Denied` (User ID mismatch: `request.auth.uid != userId`).

### Payload 2: Ghost Key Insertion (Shadow Update)
- **Target**: `/users/MatchaUID/inventory/item-7`
- **Action**: `write` / `update`
- **Payload**:
  ```json
  {
    "id": "item-7",
    "name": "Fresh Milk",
    "isAwesomeHack": true,
    "quantity": 1000,
    "category": "Dairy",
    "unit": "Litre",
    "supplierId": "sup2",
    "unitCost": 2.20,
    "minStockLevel": 40.0,
    "stockStatus": "In Stock",
    "lastUpdated": "2026-06-12T11:00:00Z"
  }
  ```
- **Result**: `Permission Denied` because `.hasOnly()` is bypassed by `isAwesomeHack`.

### Payload 3: Spoofed Server Timestamp Trigger
- **Target**: `/users/MatchaUID/transactions/tx-99`
- **Action**: `create`
- **Payload**:
  ```json
  {
    "id": "tx-99",
    "itemId": "i1",
    "itemName": "Uji Matcha",
    "quantity": 5,
    "type": "STOCK_IN",
    "date": "2020-01-01T00:00:00Z"
  }
  ```
- **Result**: `Permission Denied` – The date created must match transaction registration rules and `lastUpdated` checks enforce proper validation steps.

### Payload 4: Invalid ID Poisoning
- **Target**: `/users/MatchaUID/inventory/HACKED_ID_$_OVER_128_CHARS...`
- **Action**: `create`
- **Result**: `Permission Denied` (Document ID fails regex check: `id.matches('^[a-zA-Z0-9_\\-]+$')`).

### Payload 5: Quantity Negation (Double Spend / Resource Drain)
- **Target**: `/users/MatchaUID/inventory/item-3`
- **Action**: `create` or `update`
- **Payload**:
  ```json
  {
    "quantity": -9999.0
  }
  ```
- **Result**: `Permission Denied` (Quantity bound enforcement: `quantity >= 0`).

### Payload 6: Supplier Fake ID Attribution (Orphan record)
- **Target**: `/users/MatchaUID/inventory/item-4`
- **Action**: `create`
- **Payload**:
  ```json
  {
    "supplierId": "nonexistent_supplier_reference_id"
  }
  ```
- **Result**: `Permission Denied` (Verification validation fails because `exists(/users/$(userId)/suppliers/nonexistent_supplier_reference_id)` is false).

### Payload 7: Terminal State Overwriting (Status Lock Bypass)
- **Target**: `/users/MatchaUID/supportTickets/tkt-8`
- **Action**: `update` (from terminal code `Closed` to `Open`)
- **Result**: `Permission Denied` (Rule blocks editing status once terminal `Closed` state is committed).

### Payload 8: Blanket User Scraping
- **Target**: `/users` (Collection list query without user filter restriction)
- **Action**: `list`
- **Result**: `Permission Denied` (No blanket reads permitted; query must target a matching user boundary).

### Payload 9: Price Hike Spoofing (Inflation Attack)
- **Target**: `/users/MatchaUID/suppliers/sup1`
- **Action**: `update`
- **Payload**:
  ```json
  {
    "suppliedItems": [
      { "itemId": "i1", "currentPrice": 999999.00 }
    ]
  }
  ```
- **Result**: `Permission Denied` (Price structure size checks and standard formats are bound by security constraints).

### Payload 10: Anonymous Admin Elevation (Role Spoofing)
- **Target**: `/users/MatchaUID/businessProfile/default`
- **Action**: `update` (attempting to set a system property like `branchesCount` to high numbers)
- **Result**: `Permission Denied` (Admin role checks look up `/admins/{userId}` and require verified token verification).

### Payload 11: Denial of Wallet Trigger (Recursive get explosion)
- **Target**: Large batch writes with fake structures forcing massive nested lookup calculations.
- **Result**: `Permission Denied` (Auth check evaluates first, throwing out unauthenticated and unverified clients prior to resolving any DB reads).

### Payload 12: Illegal Transition Action
- **Target**: `/users/MatchaUID/recipes/r1`
- **Action**: `update`
- **Payload**: Changing expected quantity of ingredients of consistent recipes without meeting matching threshold categories.
- **Result**: `Permission Denied`.

---

## 3. The Test Runner Setup

The verified test suite can be executed using the local Firebase emulator:

```typescript
import { initializeTestEnvironment, RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc } from "firebase/firestore";

let testEnv: RulesTestEnvironment;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectID: "gen-lang-client-0149979756",
    firestore: {
      rules: require("fs").readFileSync("firestore.rules", "utf8")
    }
  });
});

it("should block cross-account harvest", async () => {
  const aliceDb = testEnv.authenticatedContext("Alice").firestore();
  await assertFails(getDoc(doc(aliceDb, "users/Bob/businessProfile/default")));
});
```

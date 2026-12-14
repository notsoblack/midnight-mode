# Architecture documentation

- [MosAIc 0.1.13 discovery](mosaic-0.1.13.md) — what the installed Vault,
  companion, add-on, permission, and skill systems actually implement.
- [Vault integration design](vault-integration.md) — reference entries,
  non-destructive reconciliation, proven development harness, proposed API.

The deployed production add-on runs as a sandboxed renderer in a MosAIc tab.
The only Node-side code in this repository is a development harness that
imports unmodified MosAIc modules against MosAIc's disposable test stub; it is
never packaged into the add-on.

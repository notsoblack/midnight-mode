# midnight-controller

Status: **boundary reserved, not implemented.** The verified local Midnight
controller is a separate project, and the only current Midnight adapter in the
MosAIc checkout is an untracked standalone read-only MCP server script.

A future integration may call **already configured** MCP tools through
MosAIc's `mcp:read`/`mcp:call` add-on permissions. A renderer add-on cannot
spawn a CLI, register an MCP server, sign wallet transactions, or change Vault
grants. Wallet-signing flows belong to MosAIc Core's consent UI, not this add-on.

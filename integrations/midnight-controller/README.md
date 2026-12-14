# midnight-controller

Reserved integration boundary, not an implemented module. A future controller
adapter may expose already-configured MCP tools through MosAIc's supported
`mcp:read`/`mcp:call` permissions. It must not spawn a CLI, register an MCP
server, write wallets, or bypass companion/Vault permissions from a renderer
add-on. No controller code is included in this PoC.

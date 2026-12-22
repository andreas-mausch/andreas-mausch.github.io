---
title: "Two MCP Servers for Offline Documentation and Maps"
date: 2026-12-22T22:00:00+01:00
tags: ['ai', 'mcp', 'rust', 'offline', 'documentation', 'zeal', 'dash', 'maps', 'osmand', 'openstreetmap', 'zim', 'kiwix', 'wikipedia']
thumbnail: thumbnail.jpg
---

I built two small [MCP](https://modelcontextprotocol.io) (Model Context
Protocol) servers that let an AI assistant work without the internet:
[docset-mcp](https://github.com/andreas-mausch/docset-mcp) for API
documentation and
[offline-maps-mcp](https://github.com/andreas-mausch/offline-maps-mcp) for
maps. Both are written in Rust, ship as a single binary, never fetch anything
from the network and only read data that is already on your machine.

## docset-mcp: local API documentation

AI assistants love to answer API questions from memory, and memory goes stale.
docset-mcp serves the [Zeal](https://zealdocs.org) / Dash docsets you already
have installed, so the assistant looks the real, version-pinned documentation
up locally instead of guessing or pulling a web page through a search.

The server exposes three tools, and the intended workflow is exactly as
simple as it sounds:

| Tool | What it does |
|---|---|
| `list_docsets` | Which docsets are installed, with versions and entry counts |
| `search_docs` | Find symbols or pages by name, e.g. `std::vec::Vec::set_len` |
| `get_doc` | Return one page as clean markdown, optionally just one section |

It runs as a stdio server for local clients like OpenCode or Claude Desktop,
and additionally as a Streamable HTTP server with optional bearer-token auth
if you want one long-running instance. Both classic and tarix docset storage
formats are supported, and `get_doc` can slice a page down to a single
documentation anchor, so the assistant gets the docs for one method instead of
the whole page.

Source: <https://github.com/andreas-mausch/docset-mcp>

## offline-maps-mcp: maps without an API key

The second one gives your assistant geographic answers from
[OsmAnd](https://osmand.net) `.obf` map files: no API key, no tile server, no
database, no preprocessing step. You download a regional map, point the
server at the file and ask away:

- Search addresses by street and house number, in both directions
  (geocoding and reverse geocoding).
- Find places by name, or everything of a type near a coordinate - cafés,
  pharmacies, bus stops and the lines serving them.
- Plan routes by car, bike, foot or transit. Routing is experimental and has
  no timetables, which I document loudly in the README.
- Read offline Wikipedia articles from the matching `.wiki.obf` map.

I picked the OsmAnd format because the freely downloadable regional maps
already contain the search indexes and routing graphs - the raw OpenStreetMap
extracts do not, and I found no usable spec for CoMaps' `.mwm` files.

Source: <https://github.com/andreas-mausch/offline-maps-mcp>

## zim-mcp: offline Wikipedia (not mine, but good)

The two above are mine. The third offline MCP I keep switched on is
[gordonbrander/zim-mcp](https://github.com/gordonbrander/zim-mcp), which I did
not write but reach for constantly. It serves [Kiwix](https://kiwix.org/) `.zim`
archives (Wikipedia, Wiktionary, Stack Overflow and the rest of the Kiwix
catalog) to an agent over MCP. The tools are full-text search, reading an article
as clean markdown, and listing the archives you have installed.

It has the same shape as the other two: a single pure-Rust binary that reads
files already on disk. It reads ZIM through a from-scratch Rust port of `libzim`
and searches the Xapian index that ships inside each archive, so there is no
build or preprocessing step. The one honest difference is that it also has
library tools to browse and download from the Kiwix catalog, so, unlike the
servers above, it does touch the network. That is only to fetch an archive,
though, never to answer a query. Adding, updating or removing an archive always
asks for approval over MCP, and downloads are checked against the `sha256` Kiwix
publishes.

To compare, I read the same German Wikipedia article once offline and once on
the live site. The `nopic` archive I chose ships with no images by design, and an
internal link only resolves when its target is one of the articles I actually
downloaded, but the article text itself was the same, footnotes included.

Source: <https://github.com/gordonbrander/zim-mcp>

## Why offline

For documentation it is about correctness: version-pinned docs beat a model's
recollection of a three-year-old API, and a local lookup is faster than any
web round trip. For maps it is about availability and privacy: map queries
that stay on your machine work on a train, and no third party learns where
you are sending your assistant's location questions.

My two projects share a skeleton - [rmcp](https://crates.io/crates/rmcp) for the
protocol, stdio and HTTP transports, integration tests that run against real
docsets and real map files. If you want to see what a minimal but
non-toy MCP server looks like in Rust, they are decent examples.

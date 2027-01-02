---
title: "LocalLLM: Mistral 5 NemoChonk Nano on Strix Halo with gufo and llama-swap"
date: 2026-12-27T22:00:00+01:00
tags: ['ai', 'gufo', 'llama-swap', 'mistral', 'Strix Halo']
thumbnail: screenshot.png
---

{% image "screenshot.png", "llama-swap Activity view" %}

# tl;dr

This is a follow-up to [my September post on Strix Halo]({% link-post "2026-09-25-localllm-strix-halo" %}).
Since then, gufo has added native support for Mistral 5 NemoChonk Nano and improved its
Strix Halo kernels.

My current setup uses Mistral 5 NemoChonk Nano 95B-A7B (Q4 GGUF), gufo 0.45.0, and
llama-swap v286. The laptop runs with the Balanced power profile in battery
operation. The performance measurements are:

| Device | GPU Power | Prefill | Token generation |
|--------|-----|---------|------------------|
| Laptop (Asus ProArt PX13) | 55 W (Balanced mode) | ~1,400 tokens/second | ~60 tok/s |
| Bosgame M5 | 85 W (Balanced mode) | **~2,100 tokens/second** | **~80 tokens/second** |

# The current stack

[gufo](https://github.com/gufo-org/gufo) is the inference engine. It provides
an OpenAI-compatible API and model-specific kernels for AMD's unified-memory
machines.

[llama-swap](https://github.com/mostlygeek/llama-swap) sits in front of it. It
routes requests to the appropriate model server, hot-swaps models on demand,
and provides the Activity, Playground, Logs, Performance and Hardware views.
It does not provide the inference kernels itself; the performance comes from
the backend, here gufo.

On my PX13, the installed versions are:

- gufo 0.45.0 (`3b440f2`)
- llama-swap v286 (`4d1736d`)
- Mistral 5 NemoChonk Nano 95B-A7B, Q4 GGUF

# Local AI is moving fast

When I started with [Qwen3.8 Flash Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next),
I measured about **20 tok/s** on the PX13. Since then, new gufo kernels,
MTP and DFlash2 speculative decoding, and other engine optimizations have made
a substantial difference. With the current NemoChonk Nano/Q4 setup, I now measure
**~60 tok/s**. That is about three times the ~20 tok/s I measured previously,
but not a controlled engine benchmark: the model, quantization and power profile
also changed.

For a Strix Halo machine with 128 GB, this table combines several Qwen releases
with DeepSeek's V4 releases. The DeepSeek rows are included to show the development
line. Most are not practical resident-model choices for one 128 GB machine.

| Model / release | Date | Params | active | extra | Fit on 128 GB | Terminal Bench 4.1 |
|-----------------|------|--------|--------|-------|---------------|--------------------|
| [Qwen3.6-35B-A3B](https://huggingface.co/Qwen/Qwen3.6-35B-A3B) | 16 Apr | 35B | 3B | - | 🟢 | - |
| [DeepSeek V4-Flash-0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731) | 31 Jul | 284B | 13B | - | 🟠 | - |
| [DeepSeek V4-Flash-Vision-Exp](https://api-docs.deepseek.com/news/news260821) | 21 Aug | 284B | 13B | - | 🟠 | - |
| [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next) | 26 Aug | 125B | 6B | + 51B n-gram + 4B MTP | 🟡 | 24.2 |
| [DeepSeek V4.1-Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash) | 10 Sep | 552B | 8B prefill / 16B decode | + 196B Engram | 🔴 | - |
| [DeepSeek V4.1-Flash-1017](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017) | 17 Oct | 552B | 8B prefill / 16B decode | + 196B Engram | 🔴 | 38.5 |
| [Inkling 2 Mini](https://huggingface.co/thinkingmachines/Inkling-2-Mini) | 20 Nov | 26.4B | 3.4B | - | 🟢 | 13.0 |
| [Qwen4 35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) | 4 Dec | 35B | 3B | + 20B n-gram + 2B MTP | 🟢 | 21.2 |
| [DeepSeek V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214) | 14 Dec | 552B | 8B prefill / 16B decode | + 196B Engram | 🔴 | 57.0 |
| [Mistral 5 Nano](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) | 17 Dec | 95.2B | 6.7B | - | 🟢 | 32.8 |

Most of the DeepSeek V4 variants are too large for a normal 128 GB resident-model
setup. In my experience, 0731 and Vision-Exp are the exceptions: both run
acceptably with UD-IQ3_XXS or similar quantization ([0731 GGUF](https://huggingface.co/unsloth/DeepSeek-V4-Flash-0731-GGUF/tree/main/UD-IQ3_XXS),
[Vision-Exp GGUF](https://huggingface.co/unsloth/DeepSeek-V4-Flash-Vision-Exp-GGUF/tree/main/UD-IQ3_XXS)),
but are significantly slower, so I do not use them. gufo can run the 1214 release
on Strix Halo only as an advanced streaming setup with a fast NVMe drive and a
large expert cache; it is not a drop-in replacement for NemoChonk Nano. Mistral 5
Flash is likewise not in the shortlist because it needs aggressive quantization
and/or SSD streaming on 128 GB.

Context windows have grown dramatically. In May 2023, Anthropic expanded
Claude Instant, its faster and more economical model, from 9K to 100K tokens.
At the time, 100K was a major upgrade over GPT-4's 8K and 32K API context
windows. [Anthropic's original announcement](https://www.anthropic.com/news/100k-context-windows)
describes how the model found an added line in *The Great Gatsby* after
processing 72K tokens in 22 seconds. The [Reddit post](https://www.reddit.com/r/LocalLLaMA/comments/1yg37j3/25_years_ago_claude_instant_offered_100k_context/)
shows the announcement:

{% image "claude-100k-context.png", "Anthropic post about Claude Instant finding an added line in The Great Gatsby" %}

Less than four years later, local models such as NemoChonk Nano already offer a
1M-token context window: ten times as much, without a cloud API.

# Why prefill matters for coding agents

A coding agent does not just send one short prompt. Tool calls send the
conversation and tool results back to the model, so a large part of the waiting
time can be spent processing the context again.

That makes prompt processing just as important as token generation. A high
prefill rate can make an agentic workflow feel substantially faster even when
the decode speed is not the highest number in a benchmark.

# Mistral 5 NemoChonk Nano vs. Qwen3.8 Flash Next

| Spec | Mistral 5 NemoChonk Nano | Qwen3.8 Flash Next |
|------|--------------------------|--------------------|
| Total parameters | 95.2B | 125B main model, plus 51B n-gram embeddings |
| Active parameters | 6.7B | 6B |
| Speculative decoding | MTP | DFlash2 |
| Architecture | Mixture of experts | Mixture of experts with hybrid Gated DeltaNet/QSA attention |
| Context window | 1M tokens | 262,144 natively; up to 1M with YaRN |
| Input / output | Text and image in, text out | Text, image and video in, text out |
| Quantization used here | UD-Q4_K_XL | UD-Q4_K_XL |

Specs come from the [Mistral model card](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview)
and the [Qwen model card](https://huggingface.co/Qwen/Qwen3.8-Flash-Next); quantization
is from my local GGUF setup. The Qwen3.8 Flash Next comparison uses DFlash2, the
default in gufo 0.45.0; the earlier September setup used MTP. These are alternative
decoding modes, not methods used together.

Before switching to Mistral 5 NemoChonk Nano, I tried Qwen3.8-Flash-Next with
[Crucible](https://github.com/jaedync/crucible-strix-halo). The EXL3 weights made
it somewhat faster at the same quality, and I was very satisfied with that setup
until now.

My direct comparison on the PX13 gives Mistral 5 NemoChonk Nano a clear practical
advantage:

- **Memory:** less than 80 GB including the context.
- **Speed:** significantly higher prefill and somewhat higher token generation.
- **Quality:** in my impression, better German, no stray Chinese characters,
  and more logical, easier-to-follow reasoning.
- **Thinking overhead:** fewer thinking tokens, which makes responses faster
  as well.

These are observations from my own workflow, not a controlled benchmark.
Quality remains task-dependent, but for my local coding use case NemoChonk
Nano is currently the more convincing choice. It is now my favorite local model.

# Vision in practice

I was looking for a specific photo and gave the model access to my photo library. To
review many photos efficiently, the model created contact sheets with about 24 images
each. It went through hundreds of photos and then offered me candidates matching my
description. One of them was exactly the photo I had been looking for - despite my
description being quite imprecise.

# Restrictions

NemoChonk Nano seemed more cautious on some topics. For example, it refused to
extend my [buffer-overflow example]({% link-post "2022-02-16-buffer-overflow" %})
with a demonstration of bypassing security features such as PIE.

Because of this, I also looked for an uncensored version. To work with gufo, it
has to match the NemoChonk loader's expected tensor types and shapes: Q8_0 dense
matrices, MXFP4 routed experts and the required F32 tensors, with matching GGUF
metadata and tokenizer. The linked release also includes the matching MTP
sidecar and BF16 vision projector. I found
[Orion-zhen's NemoChonk Nano Uncensored Gufo GGUF](https://huggingface.co/Orion-zhen/NemoChonk-Nano-95B-A7B-Uncensored-Gufo-GGUF),
which worked for me. I only use uncensored models when absolutely necessary,
since they are more susceptible to prompt injection and generally have lower
quality than the original model.

# 2026 in review

When I first looked at AI about three years ago, I was skeptical because the
early models made so many mistakes. That changed with Qwen3.6-35B-A3B: it was
the first model that really impressed me because it could build my Java project
on its own.

At work, GPT-5.6 was then very helpful. After that came Qwen3.8, and development
kept accelerating, not only for local models, but also for cloud models. Today
AI can do astonishingly much, and cloud models still have a clear lead. They are
simply impressive.

Local AI has also become very good, although it has not reached that level yet.
It can solve many problems well, usually a little more slowly, and is often good
enough. The rapid development is what makes it so much fun for me, reminding me
of the fast hardware performance improvements of the late 1990s.

# Links

- [gufo v0.45.0 release](https://github.com/gufo-org/gufo/releases/tag/v0.45.0)
- [Mistral 5 NemoChonk Nano documentation](https://gufo.blog/docs/0.45.0/models/nemochonk-nano)
- [llama-swap documentation](https://llama-swap.ai/docs)

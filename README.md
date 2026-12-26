# System Design 101

Learn system design step by step, from zero. Each page explains one idea in plain words, with a picture and a small example.

## Start here

Read these pages in order. Each one builds on the one before.

| | Page | You will be able to answer |
|---|---|---|
| 1 | [How a request travels](docs/00-foundations/01-how-a-request-travels.md) | What happens after I type `google.com`? |
| 2 | [Communication styles](docs/concepts/communication/00-overview.md) | What are the three communication patterns? What exactly are REST, gRPC and Kafka? |
| 3 | [API styles: GraphQL, gRPC, REST](docs/concepts/communication/01-api-styles.md) | Which one should I pick, and why? |
| 4 | [REST](docs/concepts/communication/02-rest.md) | How do I read and design a REST call? |
| 5 | [gRPC](docs/concepts/communication/03-grpc.md) | How do I call a function on another machine? |

More pages are coming, starting with server push and messaging.

## How to read a page

1. **Read from the top to "Remember".** That is the lesson.
2. **Skip the folded parts** (▶) the first time. They are extra detail.
3. **Try "Check yourself"** before you open the answers. Recalling an idea helps you keep it.
4. **Leave "Look it up later" for later.** It is there for when you build something.

Forgot a word? Look it up in the [glossary](CONTEXT.md).

## Also in this repo

| Folder | What's inside |
|---|---|
| [Examples](examples/) | Small programs you can run: locks, design patterns, SOLID, message size |
| [Benchmark](benchmarks/rest_vs_grpc/README.md) | Is gRPC faster than REST? We measured it. |
| [Project](project/foodpanda/) | A food-delivery app (like Foodpanda), built one service at a time |
| [Spikes](spikes/interactive-lesson/README.md) | Throwaway experiments with interactive lessons |

## Run the examples

```bash
python3 examples/concurrency/lock_mutex.py   # one example
python3 -m pytest examples scripts           # all examples and checks
```

For AI tools: [llms.txt](llms.txt) lists every page.

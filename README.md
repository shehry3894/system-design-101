# System Design 101

Learn system design step by step, from zero. Each page explains one idea in plain words, with a picture and a small example.

## Start here

Read the lessons in order. Each one answers the question that the one before it leaves open.

| Lesson | The question it answers |
|---|---|
| 1. [How a request travels](docs/00-foundations/01-how-a-request-travels.md) | I type `google.com`. How does my request reach a server? |
| 2. [Communication patterns](docs/concepts/communication/00-overview.md) | That server needs other programs. In which ways can programs talk? |
| 3. [API styles: GraphQL, gRPC, REST](docs/concepts/communication/01-api-styles.md) | One way is to ask and wait. Which API style should I use for it? |
| 4. [REST](docs/concepts/communication/02-rest.md) | I start with REST. How do I design a call? |
| 5. [gRPC](docs/concepts/communication/03-grpc.md) | My own services call each other all day. How do I do that with gRPC? |

Not written yet: server push and messaging, the other two patterns from lesson 2.

An API (Application Programming Interface) is the way one program lets others use it.

## How to read a page

1. **Read from the top to "Remember".** That is the lesson.
2. **Skip the folded parts** (▶) the first time. They are extra detail.
3. **Try "Check yourself"** before you open the answers. Recalling an idea helps you keep it.
4. **Read "Where you are now".** It says what you learned, and which question comes next.
5. **Leave "Look it up later" for later.** It is there for when you build something.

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

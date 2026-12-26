---
title: gRPC
prerequisites: [How a request travels, API styles, REST]
grounds: [RPC, stub, servicer, streaming RPC, trailers, metadata, deadline, status code]
---

# gRPC

**Lesson 5** · Before this: [REST](02-rest.md) · [All lessons](../../../README.md#start-here)

In lesson 4 you named a thing: `GET /orders/1`. With gRPC you name an action instead: "get order".

Calling a function in your own code is easy: `get_order(42)`. gRPC lets you call a function on **another machine** in almost the same way.

## The big idea

This is called **RPC** (Remote Procedure Call): the function looks local, but it runs somewhere else.

```python
order = stub.GetOrder(GetOrderRequest(id=42))   # runs on another server
```

gRPC ("gRPC Remote Procedure Calls") is an open source **RPC framework**: software that you install to make these calls. Google built it and [released it as open source in 2015](https://grpc.io/about/).

- **In real life:** you and the kitchen share a printed order form with numbered boxes. You fill in box 1 and box 2. The kitchen has the same form, so it knows what each box means.

That shared form is the heart of gRPC. You work in three steps:

```mermaid
flowchart LR
    accTitle: How you build with gRPC
    accDescr: You write a .proto file. A tool generates client code and server code from it. The client then calls the server through the generated code.

    P["1. Write the form<br/>(.proto file)"] --> G["2. Generate code<br/>from it"]
    G --> C["Client code<br/>(stub)"]
    G --> S["Server code<br/>(servicer)"]
    C -- "3. Call" --> S
```

## Step 1: Write the form

You describe your functions and messages in a `.proto` file. Engineers call this the **service definition**, or the **contract**:

```protobuf
service Tracking {
  rpc TrackOrder (TrackRequest) returns (stream Status);
}

message TrackRequest { int32 id = 1; }
message Status { string state = 1; }
```

Read it as: "There is a function called `TrackOrder`. You give it an `id`. It returns a stream of statuses."

The `= 1` is **not a value**. It is the **field number** (the box number on the form). gRPC sends the number instead of the name, which keeps messages small. This format is called **Protobuf** (Protocol Buffers).

> **One rule to remember:** never reuse a number. Old programs would read the new data as the old field.

## Step 2: Generate the code

A tool reads the `.proto` file and writes code for you, in many languages. You get two parts:

- The **stub**, for the client. It has the same functions as the server. You call it, and it sends the message.
- The **servicer**, for the server. You fill in what each function does. ("Servicer" is the name in Python. Other languages use other names.)

So a Python client can call a server written in Go. Both were made from the same form.

## Step 3: Call it

The client calls the stub, and the server's function runs:

```python
for status in stub.TrackOrder(TrackRequest(id=42), timeout=10):
    print(status.state)
```

Here is that call. The client asks once, and the server answers four times:

```mermaid
sequenceDiagram
    accTitle: One gRPC call that streams its answer
    accDescr: The client asks to track order 42 and allows 10 seconds. The server sends four statuses one after another, then a final status code OK.

    participant C as Client (stub)
    participant S as Server (servicer)
    C->>S: TrackOrder(id=42), wait at most 10 s
    S-->>C: PLACED
    S-->>C: COOKING
    S-->>C: ON_THE_WAY
    S-->>C: DELIVERED
    S-->>C: Finished: OK
```

## Four kinds of call

Either side can send one message or many. That gives four kinds:

| Kind | Client sends | Server sends | Example |
|---|---|---|---|
| **Unary** | One | One | Get order 42 |
| **Server streaming** | One | Many | Track order 42 |
| **Client streaming** | Many | One | Send the rider's positions, then get a summary |
| **Bidirectional streaming** | Many | Many | A live chat between customer and rider |

Start with unary. It is the simplest, and works like an ordinary function call.

## When things go wrong

A local function either returns or fails. A remote one can also be slow, or never answer. So you need three things.

### Always set a deadline

A **deadline** is how long the client will wait. gRPC sets none for you, so a call could wait forever. In Python you set it with `timeout=10`.

The server hears about the deadline too. When the time is up, the call ends with `DEADLINE_EXCEEDED`.

### Read the status code

Every call ends with a **status code**. There are 17. These are the ones to know first. The last column shows the closest code in HTTP (Hypertext Transfer Protocol), which the [REST page](02-rest.md) uses. It is only there to help you remember.

| Code | Means | Closest HTTP status |
|---|---|---|
| `OK` | It worked | 200 |
| `INVALID_ARGUMENT` | You sent something wrong | 400 |
| `UNAUTHENTICATED` | Log in first | 401 |
| `NOT_FOUND` | No such thing | 404 |
| `UNAVAILABLE` | The server can't answer now; try again soon | 503 |
| `DEADLINE_EXCEEDED` | Time ran out | 504 |

A gRPC call carries its own code and always says HTTP 200, even when it fails.

### Be careful with retries

`DEADLINE_EXCEEDED` does not mean that nothing happened. The server may have finished the work just too late. Before you try again, ask if doing it twice does harm, as with [`POST` in REST](02-rest.md#can-i-send-it-twice).

## What gRPC is not good at

- **Browsers.** A browser can't make gRPC calls directly. It needs [gRPC-Web](https://github.com/grpc/grpc-web) and a proxy (a server in the middle that translates).
- **Reading messages by eye.** They are binary. You need the `.proto` file to understand them.

This is why teams often choose gRPC *between their own services*, and REST for browsers and the public. See [Which one should I pick?](01-api-styles.md#which-one-should-i-pick)

## Try it

Build the order tracker: the server sends four statuses, one a second. Put these three files in one folder.

<details>
<summary>File 1: <code>track.proto</code></summary>

```protobuf
syntax = "proto3";
package shop;

service Tracking {
  rpc TrackOrder (TrackRequest) returns (stream Status);
}

message TrackRequest { int32 id = 1; }
message Status { string state = 1; }
```

</details>

<details>
<summary>File 2: <code>grpc_track_server.py</code></summary>

`yield` sends one status and then carries on. That is how a Python server streams.

```python
import time
from concurrent import futures
import grpc
import track_pb2
import track_pb2_grpc

STATES = ["PLACED", "COOKING", "ON_THE_WAY", "DELIVERED"]

class Tracking(track_pb2_grpc.TrackingServicer):
    def __init__(self, delay):
        self.delay = delay

    def TrackOrder(self, request, context):
        for state in STATES:
            time.sleep(self.delay)
            yield track_pb2.Status(state=state)

def serve(port=50051, delay=1.0):
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    track_pb2_grpc.add_TrackingServicer_to_server(Tracking(delay), server)
    server.add_insecure_port(f"[::]:{port}")
    server.start()
    return server

if __name__ == "__main__":
    serve().wait_for_termination()
```

</details>

<details>
<summary>File 3: <code>grpc_track_client.py</code></summary>

```python
import grpc
import track_pb2
import track_pb2_grpc

with grpc.insecure_channel("localhost:50051") as channel:
    stub = track_pb2_grpc.TrackingStub(channel)
    for status in stub.TrackOrder(track_pb2.TrackRequest(id=42), timeout=10):
        print(status.state)
```

</details>

Install the tools, generate the code, and start the server:

```bash
pip install grpcio grpcio-tools
python -m grpc_tools.protoc -I. --python_out=. --pyi_out=. --grpc_python_out=. track.proto
python grpc_track_server.py
```

In a second terminal, run `python grpc_track_client.py`. It prints one line a second:

```text
PLACED
COOKING
ON_THE_WAY
DELIVERED
```

Now change `timeout=10` to `timeout=0.2` and run it again. The call stops with `DEADLINE_EXCEEDED`.

## Check yourself

<details>
<summary>1. In <code>int32 id = 1;</code>, what does the 1 mean?</summary>

It is the field's number, not its value. The number travels in the message instead of the name `id`.

</details>

<details>
<summary>2. You forgot to set a deadline, and the server hangs. What happens to your client?</summary>

It can wait forever.

</details>

<details>
<summary>3. A monitoring tool says "all gRPC calls returned HTTP 200". Are all calls fine?</summary>

You can't tell. Failed gRPC calls also say HTTP 200. Check the gRPC status code.

</details>

## Remember
- gRPC is an RPC framework. It makes a function on another machine look like a local one.
- The `.proto` file is the shared form. Numbers travel, names don't.
- Always set a deadline, and read the gRPC status code, not the HTTP one.

## Where you are now

- **You can now:** write a `.proto` file, call a function on another machine, and set a deadline.
- **You have reached the end of the written lessons.** Together they tell one story:

```mermaid
flowchart LR
    accTitle: How the five lessons connect
    accDescr: A request reaches a server. Programs then talk in one of three patterns. For request-response you choose an API style. REST and gRPC are two of the choices.

    L1["1. A request<br/>reaches a server"] --> L2["2. Programs talk<br/>in three patterns"] --> L3["3. For request-response,<br/>choose an API style"]
    L3 --> L4["4. REST:<br/>name a thing"]
    L3 --> L5["5. gRPC:<br/>name an action"]
```

- **The next question:** what if the server must speak first, or the sender must not wait? Those are the other two patterns, [server push](00-overview.md#2-server-push-the-server-speaks-first) and [messaging](00-overview.md#3-messaging-leave-a-note). Their lessons are not written yet.

**Next:** test yourself. Go back to [Which one should I pick?](01-api-styles.md#which-one-should-i-pick) and explain each row in your own words.

## Look it up later

Skip this part on a first read.

<details>
<summary>What travels on the network</summary>

gRPC runs on HTTP version 2, written HTTP/2. One HTTP/2 connection can carry many calls at the same time. Each call is one *stream* inside it.

1. The client sends headers: `POST /shop.Tracking/TrackOrder`, the deadline (`grpc-timeout`) and any extra details.
2. The client sends its message.
3. The server sends headers, with HTTP status 200.
4. The server sends its messages. Each one starts with 5 extra bytes: 1 says if it is compressed, and 4 give its length.
5. The server sends **trailers**: headers that come *after* the messages. The real result is here, as `grpc-status` and `grpc-message`.

Why at the end? With a stream, the server only knows at the end whether everything worked.

</details>

<details>
<summary>Metadata: extra details about a call</summary>

**Metadata** is a set of names and values that travels with a call, like headers in REST. Login details go here: `authorization: Bearer <token>`.

</details>

<details>
<summary>Cancelling a call</summary>

- Either side can stop a call early.
- Work that is already done is not undone.
- When a deadline passes, gRPC cancels the call on the server too. A long-running function must check for this itself, or it keeps working for nobody.

</details>

<details>
<summary>Automatic retries</summary>

- gRPC can retry for you, but you must set the rules for each method. They go in the *service config*: settings that the service's owner gives to clients.
- Without rules, gRPC retries only when it is sure that the server's code never saw the call.
- gRPC does not assume that a call is safe to repeat.

</details>

<details>
<summary>More about status codes</summary>

- They run from 0 (`OK`) to 16 (`UNAUTHENTICATED`), and can include a short message.
- `NOT_FOUND`, `INVALID_ARGUMENT` and five others come only from your own code. gRPC itself never creates them.
- The HTTP numbers in the table above come from [Google's API definitions](https://github.com/googleapis/googleapis/blob/master/google/rpc/code.proto), not from the gRPC protocol.

</details>

<details>
<summary>Health checks and testing by hand</summary>

- **Health:** gRPC has a standard service, `grpc.health.v1.Health`, that says whether a server is ready.
- **Testing:** [`grpcurl`](https://github.com/fullstorydev/grpcurl) is like `curl` for gRPC. It needs the `.proto` file, unless the server turns on *server reflection*, which lets tools ask for its functions.

</details>

<details>
<summary>What gRPC-Web supports</summary>

Unary calls and, in one of its modes, server streaming. Client streaming and bidirectional streaming don't work from a browser.

</details>

<details>
<summary>RPC is older than gRPC</summary>

RPC is a [model](https://www.rfc-editor.org/rfc/rfc5531), not one product: call a function on another machine and wait for the answer. gRPC is a framework for it. ONC RPC (Open Network Computing RPC) and JSON-RPC are protocols for it.

</details>

## Sources

<details>
<summary>All sources for this page</summary>

- grpc.io: [Introduction to gRPC](https://grpc.io/docs/what-is-grpc/introduction/), [Core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/), [About](https://grpc.io/about/), [FAQ](https://grpc.io/docs/what-is-grpc/faq/), [Python Quick start](https://grpc.io/docs/languages/python/quickstart/), [Python Basics](https://grpc.io/docs/languages/python/basics/), [Python Generated-code reference](https://grpc.io/docs/languages/python/generated-code/)
- grpc.io guides: [Deadlines](https://grpc.io/docs/guides/deadlines/), [Cancellation](https://grpc.io/docs/guides/cancellation/), [Retry](https://grpc.io/docs/guides/retry/), [Service Config](https://grpc.io/docs/guides/service-config/), [Metadata](https://grpc.io/docs/guides/metadata/), [Status codes](https://grpc.io/docs/guides/status-codes/), [Health checking](https://grpc.io/docs/guides/health-checking/), [Reflection](https://grpc.io/docs/guides/reflection/)
- [gRPC over HTTP/2 protocol](https://github.com/grpc/grpc/blob/master/doc/PROTOCOL-HTTP2.md), [gRPC status codes](https://github.com/grpc/grpc/blob/master/doc/statuscodes.md), [Google's `code.proto`](https://github.com/googleapis/googleapis/blob/master/google/rpc/code.proto), [grpc-web README](https://github.com/grpc/grpc-web), [grpcurl README](https://github.com/fullstorydev/grpcurl)
- [protobuf.dev: Encoding](https://protobuf.dev/programming-guides/encoding/) and [proto3 guide](https://protobuf.dev/programming-guides/proto3/)
- [RFC 5531: RPC](https://www.rfc-editor.org/rfc/rfc5531), [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113)
- Full research notes: [api-styles.md](../../research/api-styles.md), §3, §9 and §10, and [communication-styles.md](../../research/communication-styles.md)

</details>

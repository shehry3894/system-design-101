---
title: "API styles: GraphQL, gRPC, REST"
prerequisites: [How a request travels, Communication patterns]
grounds: [API, API style, HTTP API, JSON, REST, RPC, gRPC, Protobuf, GraphQL, JSON-RPC, SOAP, MCP, introspection, metadata, deadline, server reflection, health check]
---

# API styles: GraphQL, gRPC, REST

**Lesson 3** · Before this: [Communication patterns](00-overview.md) · [All lessons](../../../README.md#start-here)

In lesson 2 you met three patterns. This lesson is about the first one, [request-response](00-overview.md#1-request-response-ask-and-wait): one program asks another for something and waits for the answer. There are three popular ways to do it, and this page helps you choose.

An **API** (Application Programming Interface) is the way one program lets others use it: the requests it accepts and the answers it gives. **API style** is a common name for the choice on this page.

## The big idea

All three can do the same job. They differ in **what you name when you ask**:

| | It is | You name | In a restaurant |
|---|---|---|---|
| **REST** (Representational State Transfer) | An architectural style | A thing: "order 42" | You point at a dish on the menu. The kitchen decides what comes on the plate. |
| **gRPC** ("gRPC Remote Procedure Calls") | An RPC framework | An action: "get order" | You and the kitchen share a printed form with numbered boxes. It is quick to fill in and read, if you both have the form. |
| **GraphQL** | A query language and its runtime | The exact details: "the total of order 42" | "Just the salad, no bread." You get exactly that. |

## The same question, asked three ways

A client wants order 42. The order has an `id` and a `total_cents`.

### REST: name the thing

```text
Ask:     GET /orders/42
Answer:  {"id":42,"total_cents":1050}
```

- The address `/orders/42` names the thing. The word `GET` says what to do with it.
- The server decides which fields come back.
- The answer is usually **JSON** (JavaScript Object Notation): plain text that people can read.

### gRPC: call the action

```text
Ask:     Orders.GetOrder(id=42)
Answer:  08 2a 10 9a 08
```

- It looks like calling a function in your own code, but the function runs on another machine. This idea is called **RPC** (Remote Procedure Call).
- The answer is only 5 bytes. The JSON answer above is 28.
- It is small because it is **Protobuf** (Protocol Buffers), a binary format for sending data. It sends field *numbers* instead of names. `08 2a` means "field 1 is 42".
- Both sides need the shared form, a `.proto` file, to know that field 1 is `id`. Engineers call it the **contract**.

### GraphQL: list the details

```text
Ask:     POST /graphql    { order(id: 42) { totalCents } }
Answer:  {"data":{"order":{"totalCents":1050}}}
```

- The client asked for the total only, so it got the total only.
- The request is called a **query**. Every query goes to one **endpoint** (a URL that accepts requests), usually `/graphql`.

## Good and bad sides

| | Good | Watch out |
|---|---|---|
| **REST** | Works everywhere: browsers, phones, `curl`. Answers can be cached (kept and reused). | The server picks the fields, so you may get too much, or need several calls. |
| **gRPC** | Small messages. Code for many languages is generated from one file. Streaming is built in. | Browsers can't call it directly; they need a helper (a proxy). People can't read the messages without the `.proto` file. |
| **GraphQL** | One call returns exactly what a screen needs. | The server needs more care: a client can ask for something huge, so you must set limits. Caching is harder. |

<details>
<summary>Go deeper: GraphQL's "N+1 problem"</summary>

A client asks for 20 orders, and the restaurant name of each one. A simple server makes 1 database call for the list, then 1 more for each order: 21 calls. The usual fix is **batching**: collect the 20 names into one call.

</details>

## Which one should I pick?

| Your situation | A good fit |
|---|---|
| Browsers, the public or many different clients call you | **REST** |
| Your own services call each other, perhaps in different languages | **gRPC** |
| Many screens each need different pieces of the same data | **GraphQL** |

Not sure? Start with REST. Almost every tool can call it. (This last tip is our advice, not a rule from a source.)

You can also mix them. GitHub offers a [REST API](https://docs.github.com/en/rest) and a [GraphQL API](https://docs.github.com/en/graphql) side by side.

## Is gRPC faster?

Not always. Messages are smaller, but the rest of the call also takes time.

We measured full calls in Python, on one machine ([benchmark](../../../benchmarks/rest_vs_grpc/README.md)):

| Order size | REST, typical call | gRPC, typical call | Faster |
|---|---|---|---|
| 2 items | 157 µs | 350 µs | REST |
| 1,000 items | 703 µs | 447 µs | gRPC |

(µs = microsecond, a millionth of a second.) gRPC sent about a third of the bytes for the large order, which matters more on a slow network. Other tools will give other numbers: with a slower REST client library, gRPC won at every size.

## Try it

```bash
python3 examples/communication/request_payload_size.py
```

It builds one order with two items in both formats, and prints:

```text
JSON: 143 bytes
Protobuf: 40 bytes
```

Open [request_payload_size.py](../../../examples/communication/request_payload_size.py) to see how the bytes are made.

## Check yourself

<details>
<summary>1. In REST, who decides which fields come back? And in GraphQL?</summary>

In REST, the server. In GraphQL, the client.

</details>

<details>
<summary>2. Why is a Protobuf message smaller than the same JSON?</summary>

It sends field numbers instead of field names, and it is binary instead of text.

</details>

<details>
<summary>3. Your payment service and your order service are both yours, and they talk all day. Which style would you look at first?</summary>

gRPC. Both sides are yours, so sharing a `.proto` file is easy, and no browser is involved.

</details>

## Remember
- **REST** names things. **gRPC** names actions. **GraphQL** names details.
- REST for wide reach, gRPC between your own services, GraphQL for flexible screens.
- Smaller messages do not always mean faster calls. Measure.

## Where you are now

- **You can now:** choose between REST, gRPC and GraphQL for a job, and say why.
- **The next question:** our advice was to start with REST if you are not sure. So how do you design a REST call?

**Next:** [Lesson 4: REST](02-rest.md). After that, lesson 5 does the same for gRPC. GraphQL has no lesson of its own yet.

## Look it up later

Skip this part on a first read. It is a reference for when you build something.

<details>
<summary>Full comparison: designing the API</summary>

| | GraphQL | gRPC | REST |
|---|---|---|---|
| What you design | Types and fields, e.g. `Order.totalCents` | Services and methods, e.g. `Orders.GetOrder` | Resources and methods, e.g. `GET /orders/42` |
| Contract (the written agreement) | A schema. Clients can ask the server for it (introspection). | A `.proto` file. Client and server code are generated from it. | None built in. FastAPI generates an OpenAPI 3.1 file at `/openapi.json`, and clients can be generated from it. |
| Message format | JSON is most common. File uploads are not built in. | Protobuf by default | Any. FastAPI uses JSON. |
| Who picks the fields | The client | Fixed by the message | The server |
| Kinds of call | Query (read), mutation (change), subscription (updates over time) | One request and one response, or a stream in one or both directions | One request, one response. Add SSE (Server-Sent Events) for push; FastAPI has it built in. |
| Changing the API | Add fields; mark old ones `@deprecated`; avoid versions | Add fields with new numbers; never reuse a number | No standard. [Google](https://google.aip.dev/185) puts `v1` in the path; [Azure](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) uses `?api-version=`. FastAPI marks old routes `deprecated=True`. |

</details>

<details>
<summary>Full comparison: running it in production</summary>

| | GraphQL | gRPC | REST |
|---|---|---|---|
| Travels over | Anything; HTTP (Hypertext Transfer Protocol) is most common | HTTP/2 | HTTP in practice |
| From a browser | Yes | Needs gRPC-Web and a proxy | Yes |
| Errors | An `errors` list in the body, next to any data that worked. The HTTP status is 2xx if data came back. | A code such as `NOT_FOUND` and a message, at the end of the response. The HTTP status is 200. | An HTTP status such as `404`. FastAPI sends `{"detail": ...}`, and `422` for bad input. |
| Login details | Checked by normal HTTP code, before GraphQL runs | In metadata (gRPC's headers): `authorization: Bearer <token>` | In a header: `Authorization: Bearer <token>` |
| Time limits | Same as REST | A deadline, which the server also sees. None by default. | Set in the client library. HTTPX gives up after 5 seconds without data; Requests has no limit. |
| HTTP caching | With GET and persisted documents (stored queries) | Not by general caches, because every call is a POST | GET responses |
| Testing by hand | GraphiQL in the browser (Strawberry serves it), or `curl` | `grpcurl`. It reads the `.proto` file or asks the server (server reflection). | `curl`, the browser, or the page at `/docs` in FastAPI |
| Health checks | Same as REST | A standard service, `grpc.health.v1.Health` | No standard. Kubernetes examples use `/healthz`. |
| Python library | Strawberry | `grpcio`, `grpcio-tools` | FastAPI |

The research note cites every cell in both tables: [§5](../../research/api-styles.md#5-side-by-side) and [§9](../../research/api-styles.md#9-rework-facts-2026-11-23-more-compare-rows-snippets-analogies).

</details>

<details>
<summary>Run all three yourself: install and start</summary>

Install:

```bash
pip install "fastapi[standard]" "strawberry-graphql[fastapi]" grpcio grpcio-tools
```

Copy the code from the next three blocks. Start the REST or GraphQL app with `fastapi dev <file>`, and the gRPC server with `python grpc_server.py`. The two FastAPI apps use the same port, so run one at a time.

</details>

<details>
<summary>Code: REST, <code>rest_app.py</code></summary>

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/orders/{order_id}")
async def get_order(order_id: int):
    return {"id": order_id, "total_cents": 1050}
```

Call it:

```bash
curl localhost:8000/orders/42
```

</details>

<details>
<summary>Code: gRPC, <code>shop.proto</code> and <code>grpc_server.py</code></summary>

First the shared form, `shop.proto`:

```protobuf
syntax = "proto3";
package shop;

service Orders {
  rpc GetOrder (GetOrderRequest) returns (Order);
}

message GetOrderRequest { int32 id = 1; }
message Order { int32 id = 1; int32 total_cents = 2; }
```

Generate Python code from it. This creates `shop_pb2.py` and `shop_pb2_grpc.py`:

```bash
python -m grpc_tools.protoc -I. --python_out=. --pyi_out=. --grpc_python_out=. shop.proto
```

The server, `grpc_server.py`:

```python
from concurrent import futures
import grpc
import shop_pb2
import shop_pb2_grpc

class Orders(shop_pb2_grpc.OrdersServicer):
    def GetOrder(self, request, context):
        return shop_pb2.Order(id=request.id, total_cents=1050)

def serve(port=50051):
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    shop_pb2_grpc.add_OrdersServicer_to_server(Orders(), server)
    server.add_insecure_port(f"[::]:{port}")
    server.start()
    return server

if __name__ == "__main__":
    serve().wait_for_termination()
```

Call it from a second file, and wait 2 seconds at most:

```python
import grpc
import shop_pb2
import shop_pb2_grpc

with grpc.insecure_channel("localhost:50051") as channel:
    stub = shop_pb2_grpc.OrdersStub(channel)
    print(stub.GetOrder(shop_pb2.GetOrderRequest(id=42), timeout=2))
```

</details>

<details>
<summary>Code: GraphQL, <code>graphql_app.py</code></summary>

`total_cents` in Python becomes `totalCents` in GraphQL. Strawberry does that for you.

```python
import strawberry
from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter

@strawberry.type
class Order:
    id: int
    total_cents: int

@strawberry.type
class Query:
    @strawberry.field
    async def order(self, id: int) -> Order:
        return Order(id=id, total_cents=1050)

app = FastAPI()
app.include_router(GraphQLRouter(strawberry.Schema(query=Query)), prefix="/graphql")
```

Call it:

```bash
curl -X POST localhost:8000/graphql -H 'Content-Type: application/json' \
  -d '{"query": "{ order(id: 42) { totalCents } }"}'
```

</details>

<details>
<summary>Three more names: JSON-RPC, SOAP and MCP</summary>

**JSON-RPC** ([spec](https://www.jsonrpc.org/specification)): a small RPC protocol that uses JSON.
- Ask: `{"jsonrpc": "2.0", "method": "subtract", "params": [42, 23], "id": 1}`
- Answer: `{"jsonrpc": "2.0", "result": 19, "id": 1}`
- Good: light, and it works over any connection. You can send a call that needs no reply, or many calls at once.
- Watch out: the spec has no contract file, so both sides must agree on the methods in some other way.
- Use it when you want something small. The [Language Server Protocol](https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/), which connects code editors to language tools, uses it.

**SOAP** ([spec](https://www.w3.org/TR/soap12-part1/)): structured messages in XML (Extensible Markup Language). The name is no longer an acronym. A request for order 42:

```xml
<env:Envelope xmlns:env="http://www.w3.org/2003/05/soap-envelope">
  <env:Body>
    <o:GetOrder xmlns:o="https://example.com/orders">
      <o:id>42</o:id>
    </o:GetOrder>
  </env:Body>
</env:Envelope>
```

- Good: it has a standard place for extra information (the header), and it runs over many transports.
- Watch out: reliable delivery is not included. It is a separate standard, [WS-ReliableMessaging](http://docs.oasis-open.org/ws-rx/wsrm/200702/wsrm-1.2-spec-os.html) (Web Services Reliable Messaging).
- Use it when the service you must call already speaks SOAP. (This is our reading; no source says when to pick it.)

**MCP** (Model Context Protocol, [spec](https://modelcontextprotocol.io/specification/latest)): connects AI (artificial intelligence) apps to outside tools and data.
- Its own docs compare it to ["a USB-C port for AI applications"](https://modelcontextprotocol.io/docs/getting-started/intro): one standard plug that fits many devices.
- It sends JSON-RPC messages, either to a program on the same computer or over HTTP.
- Good: build a tool once, and many AI apps can use it.
- Watch out: a tool can run any code, so the app must ask the user before it calls one.
- Use it when you want AI apps to use your service. It does not replace REST or gRPC for ordinary clients.

</details>

<details>
<summary>Facts that surprise people</summary>

- **Only REST is an architectural style.** gRPC is a framework, and GraphQL is a query language with a runtime. People still compare them as "API styles", because each one leads to a different API.
- **"HTTP API" is not a fourth style.** It means any API that travels over HTTP. All three styles can.
- **Most "REST" APIs are not strictly REST.** The original definition asks for links in every answer, and most APIs leave them out. This page uses the everyday meaning. See [REST with and without links](02-rest.md#rest-with-and-without-links-hateoas).
- **REST does not need JSON.** Neither [Roy Fielding](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm), who defined REST, nor [the HTTP standard](https://www.rfc-editor.org/rfc/rfc9110) requires it. The answer can be a web page or an image.
- **A failed gRPC call still says HTTP 200.** The real result is in a separate field, `grpc-status`.
- **In Protobuf, the number is the contract, not the name.** You can rename a field and the binary bytes stay the same. If you change its number, [it is a different field](https://protobuf.dev/programming-guides/proto3/). Names do travel in Protobuf's JSON and text formats, so a rename breaks readers there.
- **Protobuf is not always smaller.** The number `-2` in an `int32` field takes 11 bytes. `{"a":-2}` takes 8.
- **GraphQL can be cached.** Send the query with GET, and send a short hash of a stored query instead of the full text.

</details>

<details>
<summary>More on size and speed</summary>

- The 143 and 40 bytes are message bodies only. gRPC adds 5 bytes to each message, and HTTP adds headers.
- JSON shrinks well with gzip compression. Protobuf does not compress itself, but gRPC can compress each message.
- [request_encode_speed.py](../../../examples/communication/request_encode_speed.py) times only the conversion to and from bytes (needs `pip install protobuf`). On one Apple M1 Pro, Protobuf was about 12× faster to write and 6× faster to read than JSON.
- That holds only for the library's default C version. Its [pure-Python version](https://github.com/protocolbuffers/protobuf/blob/main/python/README.md) was 3–5× slower than JSON.

</details>

## Sources

<details>
<summary>All sources for this page</summary>

- [Fielding 2000, chapter 5: REST](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) and [Fielding 2008: REST APIs must be hypertext-driven](https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven)
- [RFC 9110: HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110), [RFC 9111: HTTP caching](https://www.rfc-editor.org/rfc/rfc9111), [RFC 6750: Bearer tokens](https://www.rfc-editor.org/rfc/rfc6750), [RFC 8259: JSON](https://www.rfc-editor.org/rfc/rfc8259)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html), [FastAPI: First Steps](https://fastapi.tiangolo.com/tutorial/first-steps/), [Path Parameters](https://fastapi.tiangolo.com/tutorial/path-params/), [Handling Errors](https://fastapi.tiangolo.com/tutorial/handling-errors/), [Path Operation Configuration](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/), [Server-Sent Events](https://fastapi.tiangolo.com/tutorial/server-sent-events/), [Generate Clients](https://fastapi.tiangolo.com/advanced/generate-clients/)
- [grpc.io: Introduction](https://grpc.io/docs/what-is-grpc/introduction/), [Core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/), [About](https://grpc.io/about/), [FAQ](https://grpc.io/docs/what-is-grpc/faq/), [Python Basics](https://grpc.io/docs/languages/python/basics/)
- grpc.io guides: [Deadlines](https://grpc.io/docs/guides/deadlines/), [Retry](https://grpc.io/docs/guides/retry/), [Compression](https://grpc.io/docs/guides/compression/), [Error handling](https://grpc.io/docs/guides/error/), [Status codes](https://grpc.io/docs/guides/status-codes/), [Metadata](https://grpc.io/docs/guides/metadata/), [Health checking](https://grpc.io/docs/guides/health-checking/), [Reflection](https://grpc.io/docs/guides/reflection/)
- [gRPC over HTTP/2 protocol](https://github.com/grpc/grpc/blob/master/doc/PROTOCOL-HTTP2.md), [grpc-web README](https://github.com/grpc/grpc-web), [grpcurl README](https://github.com/fullstorydev/grpcurl)
- [protobuf.dev: Overview](https://protobuf.dev/overview/), [Encoding](https://protobuf.dev/programming-guides/encoding/), [proto3 guide](https://protobuf.dev/programming-guides/proto3/), [Proto Best Practices](https://protobuf.dev/best-practices/dos-donts/), [protobuf Python README: backends](https://github.com/protocolbuffers/protobuf/blob/main/python/README.md)
- [GraphQL specification, September 2026](https://spec.graphql.org/September2026/)
- [graphql.org: Serving over HTTP](https://graphql.org/learn/serving-over-http/), [Performance](https://graphql.org/learn/performance/), [Security](https://graphql.org/learn/security/), [Schema Design](https://graphql.org/learn/schema-design/), [Authorization](https://graphql.org/learn/authorization/), [Introspection](https://graphql.org/learn/introspection/), [Response](https://graphql.org/learn/response/), [Common HTTP Errors](https://graphql.org/learn/debug-errors/), [File Uploads](https://graphql.org/learn/file-uploads/), [FAQ](https://graphql.org/faq/)
- [Strawberry: FastAPI integration](https://strawberry.rocks/docs/integrations/fastapi) and [Schema Configurations](https://strawberry.rocks/docs/types/schema-configurations)
- [HTTPX: Timeouts](https://www.python-httpx.org/advanced/timeouts/), [Requests: Timeouts](https://requests.readthedocs.io/en/latest/user/advanced/), [Kubernetes: Probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)
- [Google AIP-185: API versioning](https://google.aip.dev/185) and [Azure REST API Guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md)
- [JSON-RPC 2.0](https://www.jsonrpc.org/specification), [Language Server Protocol 3.17](https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/), [SOAP 1.2 Part 0](https://www.w3.org/TR/soap12-part0/), [SOAP 1.2 Part 1](https://www.w3.org/TR/soap12-part1/), [WS-ReliableMessaging 1.2](http://docs.oasis-open.org/ws-rx/wsrm/200702/wsrm-1.2-spec-os.html)
- [MCP: What is MCP?](https://modelcontextprotocol.io/docs/getting-started/intro), [MCP specification](https://modelcontextprotocol.io/specification/latest), [MCP transports](https://modelcontextprotocol.io/specification/latest/basic/transports)
- [GitHub REST API docs](https://docs.github.com/en/rest) and [GitHub GraphQL API docs](https://docs.github.com/en/graphql)
- Full research notes: [api-styles.md](../../research/api-styles.md) and [communication-styles.md](../../research/communication-styles.md)

</details>

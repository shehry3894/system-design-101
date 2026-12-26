---
title: REST
prerequisites: [How a request travels, API styles]
grounds: [resource, URI, representation, safe method, idempotent method, status code, header, cookie, CORS, HSTS, trace ID, idempotency key, stateless, ETag, OpenAPI, HATEOAS]
---

# REST

**Lesson 4** · Before this: [API styles](01-api-styles.md) · [All lessons](../../../README.md#start-here)

In lesson 3 you compared three ways to ask, and REST was the one that *names a thing*. Now you will learn to design a REST call.

REST (Representational State Transfer) is an **architectural style**: a set of design rules for an API (Application Programming Interface). It is not a protocol, and it is not software that you install. It reuses what the web already has: addresses, and a few standard verbs.

## The big idea

Every REST call is a short sentence: **a verb and a thing**.

```text
GET     /orders/1     Show me order 1
DELETE  /orders/1     Remove order 1
```

The server replies with **a number and, usually, some data**:

```text
200   {"id":1,"total_cents":1050}     Fine, here it is
404   {"detail":"Order not found"}    There is no such order
```

- **In real life:** a menu where every dish has a number. You say the number and what you want to do with it. The kitchen decides how the plate looks.

A REST call has four parts: the thing, the verb, the number, and notes on the side. Here they are, one by one.

## Part 1: The thing (resource)

Anything you can name is a **resource**: an order, a customer, a menu. Each one has its own address:

```text
/orders          all orders
/orders/1        order 1
```

The formal word for this address is **URI** (Uniform Resource Identifier). At work you will also hear **URL** (Uniform Resource Locator) and **endpoint**: a method plus a path, such as `GET /orders/1`.

Use nouns in the address, not verbs. Write `/orders/1`, not `/getOrder?id=1`. [Google's API guide](https://google.aip.dev/121) puts it the same way: resources are nouns, methods are verbs.

## Part 2: The verb (method)

HTTP (Hypertext Transfer Protocol) gives you a small set of verbs. They are called **HTTP methods**, or informally HTTP verbs:

| Method | Says | Example |
|---|---|---|
| `GET` | Show me this | `GET /orders/1` |
| `POST` | Process this, e.g. create a new one | `POST /orders` |
| `PUT` | Create or replace the whole thing | `PUT /orders/1` |
| `PATCH` | Change part of it | `PATCH /orders/1` |
| `DELETE` | Remove it | `DELETE /orders/1` |

### Can I send it twice?

You press "Place order", and the connection drops. Did the order go through? You don't know. Is it safe to try again?

- `POST` twice may create **two orders**. Not safe to repeat.
- `DELETE` twice leaves the order just as gone as once. Safe to repeat.

A method that has the same effect once or many times is called **idempotent**. In real life, pressing a lift button five times calls the lift once. Ordering pizza five times brings five pizzas.

| Method | Only reads (**safe**) | Can be repeated (**idempotent**) |
|---|---|---|
| `GET` | Yes | Yes |
| `PUT` | No | Yes |
| `DELETE` | No | Yes |
| `POST` | No | No |
| `PATCH` | No | No |

The *effect* is the same, but the answer may differ. In our example app, the first `DELETE` answers 204 and the second answers 404.

## Part 3: The number (status code)

The first digit tells you most of the story:

| Starts with | Means | Common examples |
|---|---|---|
| **2** | It worked | 200 OK, 201 Created, 204 No Content (it worked, nothing to send) |
| **3** | Look elsewhere, or use your copy | 301 Moved Permanently, 304 Not Modified |
| **4** | **You** made a mistake | 400 Bad Request, 401 Unauthorized (log in first), 404 Not Found, 422 Unprocessable Content (FastAPI's answer to invalid input) |
| **5** | The **server** has a problem | 500 Internal Server Error |

If you meet a number you don't know, use its first digit. A client treats an unknown 4xx code like 400.

## Part 4: The notes on the side (headers)

An **HTTP header** is a `Name: value` line that travels with the message. It is like the label on a parcel: you can read it without opening the box.

Learn these four first:

| Header | Sent by | Says |
|---|---|---|
| `Content-Type: application/json` | Both | "The body is JSON" (JavaScript Object Notation) |
| `Authorization: Bearer <token>` | Client | "This is who I am" |
| `Location: /orders/1` | Server | "Your new order is here" |
| `Cache-Control: max-age=60` | Both | "You may reuse this for 60 seconds" |

There are more in [All the headers](#all-the-headers), when you need them.

## The whole life of an order

Now all four parts together:

```mermaid
sequenceDiagram
    accTitle: The life of one order over REST
    accDescr: The client creates an order with POST and gets 201 with the new address. It reads the order with GET and gets 200. It deletes the order and gets 204. A last GET gets 404.

    participant C as Client
    participant S as Server
    C->>S: POST /orders (total 1050 cents)
    S-->>C: 201 Created, Location: /orders/1
    C->>S: GET /orders/1
    S-->>C: 200 OK, the order
    C->>S: DELETE /orders/1
    S-->>C: 204 No Content
    C->>S: GET /orders/1
    S-->>C: 404 Not Found
```

## Two ideas that help REST grow

### The server keeps no memory of you (stateless)

Every request carries everything the server needs, including who you are. The server does not remember your last request.

- **Good:** any server can answer any request, so you can add more servers easily.
- **Cost:** the same details are sent again and again.

In real life, it is a help desk where you show your ticket at every visit. Any clerk can help you, because no clerk has to remember you.

### Don't send what hasn't changed (caching)

The server can give each version of an answer a label, called an **ETag** (entity tag). The client shows the label next time:

```mermaid
sequenceDiagram
    accTitle: Saving a download with an ETag
    accDescr: The client gets an order with the label v1. Next time it asks for the order only if the label is no longer v1. Nothing changed, so the server answers 304 without a body, and the client uses its own copy.

    participant C as Client
    participant S as Server
    C->>S: GET /orders/1
    S-->>C: 200 OK, ETag: "v1", the order
    Note over C: Keeps a copy
    C->>S: GET /orders/1, If-None-Match: "v1"
    S-->>C: 304 Not Modified, no body
    Note over C: Uses its copy
```

## Try it

Save this as `rest_orders.py`. It creates, reads, replaces and deletes orders, and keeps them in memory.

<details>
<summary>Code: <code>rest_orders.py</code></summary>

```python
from itertools import count
from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel

app = FastAPI()
orders, ids = {}, count(1)

class OrderIn(BaseModel):
    total_cents: int

@app.post("/orders", status_code=201)
async def create_order(order: OrderIn, response: Response):
    order_id = next(ids)
    orders[order_id] = order.total_cents
    response.headers["Location"] = f"/orders/{order_id}"
    return {"id": order_id, "total_cents": order.total_cents}

@app.get("/orders/{order_id}")
async def get_order(order_id: int):
    if order_id not in orders:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"id": order_id, "total_cents": orders[order_id]}

@app.put("/orders/{order_id}")
async def replace_order(order_id: int, order: OrderIn):
    orders[order_id] = order.total_cents
    return {"id": order_id, "total_cents": order.total_cents}

@app.delete("/orders/{order_id}", status_code=204)
async def delete_order(order_id: int):
    if orders.pop(order_id, None) is None:
        raise HTTPException(status_code=404, detail="Order not found")
```

It sends no `ETag`, so it never answers 304.

</details>

Install FastAPI and start the app:

```bash
pip install "fastapi[standard]"
fastapi dev rest_orders.py
```

In a second terminal, create an order, delete it, then look for it. The `-w` part prints the status code.

```bash
curl -s -w ' %{http_code}\n' -X POST localhost:8000/orders -H 'Content-Type: application/json' -d '{"total_cents": 1050}'
curl -s -w '%{http_code}\n' -X DELETE localhost:8000/orders/1
curl -s -w ' %{http_code}\n' localhost:8000/orders/1
```

Output:

```text
{"id":1,"total_cents":1050} 201
204
{"detail":"Order not found"} 404
```

You can also open `http://localhost:8000/docs` in a browser and click through the same calls. FastAPI builds that page for you.

## Check yourself

<details>
<summary>1. You want to change only the delivery address of order 7. Which method and address do you use?</summary>

`PATCH /orders/7`. `PUT` would replace the whole order.

</details>

<details>
<summary>2. You get a 503, and you have never seen that number. Whose problem is it?</summary>

The server's. It starts with 5.

</details>

<details>
<summary>3. A <code>PUT</code> request gets no reply. Can the client send it again?</summary>

Yes. `PUT` is idempotent: sending it twice has the same effect as sending it once.

</details>

## Remember
- A REST call is **a verb and a thing**: `GET /orders/1`.
- The first digit of the status code tells you who has the problem: 4 is you, 5 is the server.
- `GET`, `PUT` and `DELETE` can be repeated. `POST` and `PATCH` can't, unless you add something extra.

## Where you are now

- **You can now:** read a REST call, and design one with the right method and status code.
- **The next question:** REST suits browsers and the public. What if both programs are yours, and they call each other all day?

**Next:** [Lesson 5: gRPC](03-grpc.md). It does the same job in another way: you name an *action*, not a thing.

## Look it up later

Skip this part on a first read. Come back when you build an API.

### All the headers

Names are not case-sensitive: `Location` and `location` are the same. HTTP/2 always sends them in lowercase.

<details>
<summary>Describing the message</summary>

| Header | Sent by | What it does | Example |
|---|---|---|---|
| `Content-Type` | Both | The body's format | `Content-Type: application/json` |
| `Accept` | Client | The formats the client wants back | `Accept: application/json` |
| `Accept-Encoding` | Client | The compression that the client can read | `Accept-Encoding: gzip` |
| `Content-Encoding` | Server | The compression that the server used | `Content-Encoding: gzip` |
| `Location` | Server | Where the new resource is, with 201 | `Location: /orders/1` |

</details>

<details>
<summary>Logging in, and being told "no"</summary>

| Header | Sent by | What it does | Example |
|---|---|---|---|
| `Authorization` | Client | Who is calling | `Authorization: Bearer <token>` |
| `WWW-Authenticate` | Server | How to log in. Required with 401. | `WWW-Authenticate: Bearer` |
| `Allow` | Server | The methods that this address supports. Required with 405 Method Not Allowed. | `Allow: GET, PUT, DELETE` |
| `Retry-After` | Server | How many seconds to wait, with 429 Too Many Requests or 503 Service Unavailable | `Retry-After: 60` |

</details>

<details>
<summary>Caching, and not overwriting each other's work</summary>

| Header | Sent by | What it does | Example |
|---|---|---|---|
| `Cache-Control` | Both | How long an answer may be reused. `no-store` means never store it. | `Cache-Control: max-age=60` |
| `ETag` | Server | A label for this version | `ETag: "v1"` |
| `If-None-Match` | Client | "Send it only if it changed." If not, the answer is 304. | `If-None-Match: "v1"` |
| `If-Match` | Client | "Change it only if it is still this version." If not, the answer is 412 Precondition Failed. So two people can't overwrite each other by accident. | `If-Match: "v1"` |

</details>

<details>
<summary>Browser safety: cookies, CORS and HSTS</summary>

| Header | Sent by | What it does | Example |
|---|---|---|---|
| `Set-Cookie` | Server | Stores a small value (a cookie) in the browser. `HttpOnly` hides it from scripts. `Secure` sends it only over HTTPS (encrypted HTTP). | `Set-Cookie: session=abc; Secure; HttpOnly` |
| `Cookie` | Browser | Sends that value back on later requests | `Cookie: session=abc` |
| `Origin` | Browser | The website whose page made the request | `Origin: https://shop.example` |
| `Access-Control-Allow-Origin` | Server | Which other websites may read this answer | `Access-Control-Allow-Origin: https://shop.example` |
| `Strict-Transport-Security` | Server | "Use only HTTPS for this site", for `max-age` seconds. Browsers ignore it over plain HTTP. | `Strict-Transport-Security: max-age=31536000` |

- `Access-Control-Allow-Origin` belongs to **CORS** (Cross-Origin Resource Sharing). The browser enforces it, not the server. Before some requests, the browser first asks for permission with an `OPTIONS` request, called a preflight.
- `Strict-Transport-Security` is **HSTS** (HTTP Strict Transport Security).

</details>

<details>
<summary>Many services: tracing and safe retries</summary>

| Header | Sent by | What it does |
|---|---|---|
| `traceparent` | Each service | Carries one ID (identifier) through every service that a request visits, so you can join their logs. It is a [web standard](https://www.w3.org/TR/trace-context/). |
| `Idempotency-Key` | Client | Makes a `POST` safe to repeat. The server runs it once, and answers a repeat with the same result. It is still a [draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/), not a standard. |

```text
traceparent: 00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01
Idempotency-Key: "8e03978e-40d5-43e8-bc93-6894a57f9324"
```

</details>

<details>
<summary>See real headers from our app</summary>

Add `-i` to the first `curl` command. The answer starts with the headers:

```text
HTTP/1.1 201 Created
date: Fri, 04 Dec 2026 17:31:46 GMT
server: uvicorn
content-length: 27
content-type: application/json
location: /orders/1

{"id":1,"total_cents":1050}
```

</details>

### REST with and without links (HATEOAS)

Most APIs that are called "REST" skip one rule of the original definition: **links**. The rule's name is **HATEOAS** (Hypermedia as the Engine of Application State).

Engineers describe the difference with the **Richardson Maturity Model**, which gives an API a level:

- **Level 2, no links:** resources, HTTP methods and status codes. The client reads the docs and builds the addresses itself. In real life: a list of saved addresses.
- **Level 3, with links (HATEOAS):** each answer includes links to what you can do next. In real life: browsing a website by clicking.

<details>
<summary>An example, the trade-offs, and why most APIs skip the links</summary>

A level 3 answer might look like this. No standard says how to write the links.

```json
{"id": 1, "total_cents": 1050,
 "links": {"self": "/orders/1", "payment": "/orders/1/payment"}}
```

| | Level 3 (with links) | Level 2 (no links) |
|---|---|---|
| Good | The server can change its addresses without breaking clients. Links show what is possible next. | Simpler to build. Tools such as OpenAPI support it fully. |
| Watch out | A link doesn't say which method to use, so clients still need the docs. Clients can still write addresses by hand. | If an address changes, clients break. By the original definition, it isn't REST. |
| Use when | People use the app directly, or it is a public API whose addresses may change. [GitHub's REST API](https://docs.github.com/en/rest/using-the-rest-api/getting-started-with-the-rest-api#hypermedia) includes links. | Services call each other and share an OpenAPI file. [Zalando's guidelines](https://opensource.zalando.com/restful-api-guidelines/) require level 2. |

- **Why skip the links?** Zalando says they add complexity "without real value" in its setting, because its developers read the docs anyway. Microsoft notes that [many published web APIs](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design#web-api-maturity-model) have no links either.
- **Who set the rule?** Roy Fielding, who defined REST. He says that an API without links ["cannot be RESTful"](https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven).
- **The model:** [Martin Fowler](https://martinfowler.com/articles/richardsonMaturityModel.html) explains all its levels with examples.
- **At work,** people say "REST API" or "RESTful API" for both levels.

</details>

### More details

<details>
<summary>Describing, changing and extending your API</summary>

- **Contract.** REST has no contract file of its own. The **OpenAPI Specification** is the usual way to describe one. FastAPI, a Python web framework, writes it for you at `/openapi.json`, and tools can generate client code from it.
- **Versions.** No standard says how to do it. [Google](https://google.aip.dev/185) puts `v1` in the path; [Azure](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) uses `?api-version=`. FastAPI marks an old route with `deprecated=True`.
- **Push.** In REST the client always asks first. If the server must send updates, add SSE (Server-Sent Events). FastAPI has it built in.
- **Format.** The data that the server sends is called a **representation** of the resource. It is often JSON, but a web page or an image works too.

</details>

## Sources

<details>
<summary>All sources for this page</summary>

- [Fielding 2000, chapter 5: REST](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) and [Fielding 2008: REST APIs must be hypertext-driven](https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven)
- [RFC 9110: HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110), [RFC 9111: HTTP caching](https://www.rfc-editor.org/rfc/rfc9111), [RFC 5789: PATCH](https://www.rfc-editor.org/rfc/rfc5789), [RFC 6750: Bearer tokens](https://www.rfc-editor.org/rfc/rfc6750), [RFC 6585: 429 Too Many Requests](https://www.rfc-editor.org/rfc/rfc6585), [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113)
- Headers beyond HTTP itself: [RFC 6265: Cookies](https://www.rfc-editor.org/rfc/rfc6265), [WHATWG Fetch: CORS protocol](https://fetch.spec.whatwg.org/#http-cors-protocol), [FastAPI: CORS](https://fastapi.tiangolo.com/tutorial/cors/), [RFC 6797: HSTS](https://www.rfc-editor.org/rfc/rfc6797), [W3C Trace Context](https://www.w3.org/TR/trace-context/), [Idempotency-Key draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/)
- [HTML: Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- FastAPI: [First Steps](https://fastapi.tiangolo.com/tutorial/first-steps/), [Response Status Code](https://fastapi.tiangolo.com/tutorial/response-status-code/), [Handling Errors](https://fastapi.tiangolo.com/tutorial/handling-errors/), [Response Headers](https://fastapi.tiangolo.com/advanced/response-headers/), [Path Operation Configuration](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/), [Generate Clients](https://fastapi.tiangolo.com/advanced/generate-clients/), [Server-Sent Events](https://fastapi.tiangolo.com/tutorial/server-sent-events/)
- [Google AIP-121: Resource-oriented design](https://google.aip.dev/121), [Google AIP-185: API versioning](https://google.aip.dev/185) and [Azure REST API Guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md)
- REST with and without links: [Martin Fowler: Richardson Maturity Model](https://martinfowler.com/articles/richardsonMaturityModel.html), [Microsoft Learn: Web API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design), [Zalando RESTful API Guidelines](https://opensource.zalando.com/restful-api-guidelines/), [GitHub Docs: Hypermedia](https://docs.github.com/en/rest/using-the-rest-api/getting-started-with-the-rest-api#hypermedia)
- Full research note: [api-styles.md](../../research/api-styles.md), §2, §9, §10, §11 and §13

</details>

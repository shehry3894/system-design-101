# System Design 101: glossary

One short definition per term. Each term links to the page or example that teaches it. When two words mean the same thing, we use one and list the other under _Avoid_.

## Concurrency

**Mutex**: A lock only one thread can hold at a time. [Example](examples/concurrency/lock_mutex.py)
_Avoid_: Lock (when you mean this specific kind)

**RLock**: A mutex the holding thread may acquire again without blocking itself. [Example](examples/concurrency/lock_rlock.py)
_Avoid_: Recursive lock

**Semaphore**: A counter of free slots, so at most N threads can enter. [Example](examples/concurrency/limit_semaphore.py)

**Event**: A flag that threads wait on until another thread sets it. [Example](examples/concurrency/wait_event.py)

**Condition**: A lock plus "wait until something is true", woken by notify. [Example](examples/concurrency/wait_condition.py)

**Barrier**: A meeting point where N threads wait until all have arrived. [Example](examples/concurrency/wait_barrier.py)

**GIL** (Global Interpreter Lock): The CPython lock that lets only one thread run Python code at a time. [Example](examples/concurrency/gil.py)

## Design patterns

**Singleton**: A class with exactly one instance. [Example](examples/patterns/creational_singleton.py)

**Factory Method**: A method that subclasses override to choose which object to create. [Example](examples/patterns/creational_factory_method.py)
_Avoid_: Factory (too vague; a "simple factory" is a different thing)

**Abstract Factory**: An object that creates a matching family of objects. [Example](examples/patterns/creational_abstract_factory.py)

**Builder**: An object that assembles a complex object step by step. [Example](examples/patterns/creational_builder.py)

**Prototype**: An object you copy to make new similar objects. [Example](examples/patterns/creational_prototype.py)

## Principles

**SOLID**: Five class-design principles: Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion. [Examples](examples/principles/solid/)

**Dependency injection**: Passing a dependency in from outside instead of creating it inside. [Example](examples/principles/solid/d_dependency_inversion.py)

## How a request travels

Taught in [How a request travels](docs/00-foundations/01-how-a-request-travels.md). Sources: [research note](docs/research/how-a-request-travels.md).

**Client**: The program that asks. **Server**: the program that answers.

**IP address** (Internet Protocol address): A number that says where a host (a computer) is on the network.

**Private address**: An address from 10/8, 172.16/12 or 192.168/16. It is only unique inside one network.

**NAT** (Network Address Translation): The router maps private addresses to its own public one.
_Avoid_: NAPT, Network Address Port Translation (when the difference doesn't matter)

**DNS** (Domain Name System): The system that turns a domain name into an IP address.

**Domain name**: A list of labels, like `google` + `com`.

**Registrar**: The company you buy a domain name from. It sits between you and the registry.

**Registry**: The operator that runs a top-level domain such as `.com`.

**Resolver**: A program that asks DNS servers to turn a name into an address. The *stub* resolver in your OS asks a *recursive* resolver, which does the real work.

**TLD** (top-level domain): The last part of a domain name, such as `.com`.

**Cache**: A kept copy of an answer, used again instead of asking again.

**TTL** (time to live): How many seconds a DNS answer may be cached.

**TCP** (Transmission Control Protocol): Gives a reliable, in-order byte stream over IP.

**Port**: A number that picks the application on a host, e.g. 443 for HTTPS (HTTP over TLS).

**TLS** (Transport Layer Security): Encrypts and authenticates the connection.

**ALPN** (Application-Layer Protocol Negotiation): The part of the TLS handshake where both sides agree which protocol, such as HTTP/2, runs on the connection.

**HTTPS**: HTTP sent over TLS, so it is private and the server is checked.

**HTTP request** (Hypertext Transfer Protocol): A method (like `GET`) plus a target, headers and an optional body.

**Header** (HTTP header field): A `Name: value` line sent before the body, such as `Content-Type: application/json`. It says how to read the body or handle the message. Names are case-insensitive.

**Cookie**: A small name-value pair a server stores in the browser with `Set-Cookie`; the browser sends it back in the `Cookie` header.

**Origin**: Protocol plus domain plus port, such as `https://shop.example:443`. Two pages share an origin only if all three match.

**CORS** (Cross-Origin Resource Sharing): Headers with which a server tells browsers that pages from other origins may read its responses.

**HSTS** (HTTP Strict Transport Security): A response header telling browsers to reach the site only over HTTPS, for a set time.

**Trace ID**: An ID that follows one request across many services, sent in the `traceparent` header, so their logs can be joined.

**Idempotency key**: A unique value a client sends with a POST, so the server runs it once even if the client retries.

**Gateway**: A server in front of the real servers that forwards requests to them. Load balancing is one of its jobs.
_Avoid_: Reverse proxy (same thing; we say gateway)

## Communication styles

Taught in [Communication styles](docs/concepts/communication/00-overview.md), [API styles](docs/concepts/communication/01-api-styles.md), [REST](docs/concepts/communication/02-rest.md) and [gRPC](docs/concepts/communication/03-grpc.md). Sources: [hub research note](docs/research/communication-styles.md), [API styles research note](docs/research/api-styles.md).

**Communication style**: How two programs exchange messages. This repo uses three groups, also called patterns: request-response, server push and messaging. A technology such as Apache Kafka is not a pattern; it is one way to do messaging.
_Avoid_: API style (that is one group only), protocol (HTTP, MQTT and so on are protocols)

**Request-response**: The caller sends a request and waits for the answer.
_Avoid_: RPI, Remote Procedure Invocation, request/reply (other names for the same group)

**Server push**: The server sends a message to a client the moment something happens, without a new request. This group name is ours; the sources don't name one.

**Messaging**: Programs send messages through a channel, usually a broker, and the sender doesn't wait for the receiver.
_Avoid_: Async messaging (same thing)

**Broker**: The program in the middle of messaging. It holds messages until a receiver takes them. Examples: Apache Kafka, RabbitMQ.

**API** (Application Programming Interface): The list of things a program lets other programs ask for.

**API style**: One way to shape request-response calls, such as REST, gRPC or GraphQL.
_Avoid_: API protocol, API architecture

**HTTP API**: Any API whose messages travel over HTTP. It is an umbrella term, not one of the options.

**REST** (Representational State Transfer): An architectural style for APIs over HTTP, built on resources and standard methods. In this repo, "REST" also covers JSON-over-HTTP APIs that skip links in responses, as most do.
_Avoid_: RESTful (same thing)

**RPC** (Remote Procedure Call): Calling a function in another process as if it were local. The caller waits for the reply. gRPC, JSON-RPC, XML-RPC and MCP are RPC protocols.

**MCP** (Model Context Protocol): An open protocol that connects AI apps to tools and data. Its messages are JSON-RPC 2.0.

**gRPC**: An RPC framework that runs over HTTP/2 and uses Protobuf by default. The name stands for "gRPC Remote Procedure Calls".

**Protobuf** (Protocol Buffers): A binary format that sends field numbers instead of field names. [Example](examples/communication/request_payload_size.py)
_Avoid_: Proto (when you mean the format, not the `.proto` file)

**GraphQL**: A query language and execution engine. The client names the fields it wants, at one endpoint.

**JSON** (JavaScript Object Notation): A text format of names and values, such as `{"id": 42}`.

**JSON-RPC** (JavaScript Object Notation Remote Procedure Call): A small RPC protocol that uses JSON and works over any transport.

**SOAP**: A protocol for structured messages in XML (Extensible Markup Language). The name is no longer an acronym.

**Introspection**: A GraphQL query about the schema itself. Tools such as GraphiQL use it to show what an API offers.

**Metadata**: Key-value pairs sent with a gRPC call, like HTTP headers. Auth tokens travel here, e.g. `authorization: Bearer <token>`.

**Deadline**: How long a gRPC client will wait for a call. It is sent to the server. gRPC sets none unless you do.

**Server reflection**: A gRPC service that lists a server's Protobuf APIs, so tools such as `grpcurl` can call it without the `.proto` file.

**Health check**: A request that asks whether a service can serve traffic. gRPC has a standard health service; HTTP has no standard one.

**HATEOAS** (Hypermedia as the Engine of Application State): Fielding's rule that each REST response links to what the client can do next, so the client needs only the first URL. Most APIs called REST skip it.

**Resource**: Anything that can be named, such as an order. In REST, each resource has a URI.

**URI** (Uniform Resource Identifier): The name of a resource, e.g. `/orders/1`.
_Avoid_: URL, endpoint (when you mean the resource's name)

**Representation**: The bytes a server sends to show a resource's state, in a media type such as JSON.

**Safe method**: An HTTP method that only reads, such as GET.

**Idempotent method**: An HTTP method with the same effect sent once or many times, such as PUT or DELETE, so a client may repeat it.

**Status code**: A number that says how a call went. HTTP uses three digits, and the first is the class (e.g. 404). gRPC has 17 codes, sent in trailers.

**Stateless**: Each request carries everything the server needs; the server keeps no session between requests.

**ETag** (entity tag): A label for one version of a resource. The client sends it back in `If-None-Match`, and gets 304 if nothing changed.

**OpenAPI**: A standard format that describes an HTTP API. FastAPI generates it at `/openapi.json`.

**Stub**: The client-side object generated from a `.proto` file. Calling its methods makes gRPC calls.

**Servicer**: The server-side class generated from a `.proto` file. In Python you subclass it to implement the service.

**Streaming RPC**: A gRPC call where one or both sides send a sequence of messages: server, client or bidirectional streaming.

**Trailers**: Fields sent after the message body. gRPC puts its status there, in `grpc-status`.

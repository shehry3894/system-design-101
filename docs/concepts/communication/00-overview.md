---
title: "Communication styles: request-response, server push, messaging"
prerequisites: [How a request travels]
grounds: [communication pattern, request-response, synchronous, server push, messaging, asynchronous, broker, producer, consumer, publish/subscribe]
---

# Communication styles: request-response, server push, messaging

An app is made of programs that talk to each other. Your phone talks to a server. That server talks to other servers. This page explains three basic ways to do it.

## The big idea

A **communication pattern** is a *way* for programs to talk, such as "leave a message and carry on". (Some sources say "communication style". It means the same.)

A pattern is not something you install. Kafka and gRPC are software that you *use* to follow a pattern. In real life, leaving a message for someone is a way to talk; a sticky note or voicemail is what you use to do it.

There are many names to learn, but this page needs only **three communication patterns**. Learn them first.

Here are the three patterns in a restaurant:

| Pattern | In the restaurant | In a food app |
|---|---|---|
| **Request-response** | You ask the waiter a question and wait for the answer | "Show me the menu" |
| **Server push** | You get a pager. It buzzes when your food is ready. | "Your rider has arrived" |
| **Messaging** | The waiter pins your order in the kitchen and walks away. A cook takes it when free. | "Order placed: someone please prepare it" |

## The three patterns

### 1. Request-response: ask and wait

```mermaid
sequenceDiagram
    accTitle: Request-response
    accDescr: The client sends a request, waits, and gets the response from the server.
    participant C as Client
    participant S as Server
    C->>S: Request: show me the menu
    Note over C: Waits
    S-->>C: Response: the menu
```

- The **client** is the program that asks. The **server** is the program that answers.
- Engineers also call this **synchronous communication**, because the caller waits.
- **Good:** simple. You ask, and you get the answer.
- **Cost:** both programs must be running at the same time.
- **What people use:** REST (Representational State Transfer), gRPC ("gRPC Remote Procedure Calls"), GraphQL.

### 2. Server push: the server speaks first

```mermaid
sequenceDiagram
    accTitle: Server push
    accDescr: The client connects or registers once. Later the server sends updates whenever something happens, without a new request.
    participant C as Client
    participant S as Server
    C->>S: Tell me when something changes
    Note over S: Later, something happens
    S-->>C: Your food is cooking
    S-->>C: Your rider is on the way
```

- The client signs up once. After that, the server sends news when it happens.
- **Good:** the client doesn't need to keep asking "Is it ready yet?"
- **Cost:** the server must know whom to tell, and how to reach them.
- **What people use:** SSE (Server-Sent Events), webhooks, WebSocket.

### 3. Messaging: leave a note

```mermaid
sequenceDiagram
    accTitle: Messaging through a broker
    accDescr: The sender gives a message to the broker and carries on at once. The broker keeps the message until the receiver is ready to take it.
    participant A as Sender
    participant B as Broker
    participant R as Receiver
    A->>B: New order: 42
    Note over A: Carries on with other work
    Note over B: Keeps the message
    B->>R: New order: 42
    Note over R: Works on it when ready
```

- A **message broker** sits in the middle and holds the messages. In the restaurant, it is the rail where the order tickets hang.
- Engineers call the sender the **producer** (or publisher) and the receiver the **consumer** (or subscriber).
- This is **asynchronous communication**, because the sender does not wait.
- **Good:** the sender doesn't wait. If the receiver is down for a while, the message waits for it.
- **Cost:** the broker is one more system to run, and it must almost never fail.
- **What people use:** RabbitMQ (a message broker) and Apache Kafka (an event streaming platform).
- **One message, many consumers?** That is called **publish/subscribe** (pub/sub). In Kafka, a message is not removed when someone reads it. It is [kept for a set time](https://kafka.apache.org/intro), so many programs can read the same one.

## Use the exact word

These names are not all the same kind of thing. Engineers notice when someone mixes them up, so learn the right word with each name. (An **API**, Application Programming Interface, is the way one program lets others use it.)

| Name | It is | It is not |
|---|---|---|
| **REST** | An architectural style: a set of design rules | A protocol, or software you install |
| **gRPC** | An RPC (Remote Procedure Call) framework: software you install | An architectural style |
| **GraphQL** | A query language for APIs, and the runtime that executes it | A database |
| **WebSocket** | A protocol: agreed rules for exchanging messages | A framework |
| **Webhook** | An HTTP (Hypertext Transfer Protocol) callback: one service calls another when something happens | A protocol of its own |
| **RabbitMQ** | A message broker | A pattern |
| **Apache Kafka** | An event streaming platform | A pattern |

A quick way to say it: "We use the *messaging pattern*, with *Kafka* as our event streaming platform."

## Which one do I need?

Ask these questions in order. Stop at the first "yes".

```mermaid
flowchart TD
    accTitle: Picking a communication style
    accDescr: If the caller needs the answer now, use request-response. Otherwise, if a client must hear about a change right away, use server push. Otherwise, if there are many receivers, or a receiver may be offline, or the sender must not wait, use messaging. If none of these hold, request-response is enough.

    Q1{"Does the caller need<br/>the answer now?"}
    Q2{"Must a client hear about<br/>a change right away?"}
    Q3{"Many receivers, or one that<br/>may be offline, or a sender<br/>that must not wait?"}
    RR["Request-response"]
    PUSH["Server push"]
    MSG["Messaging"]
    RR2["Request-response<br/>is enough"]

    Q1 -- Yes --> RR
    Q1 -- No --> Q2
    Q2 -- Yes --> PUSH
    Q2 -- No --> Q3
    Q3 -- Yes --> MSG
    Q3 -- No --> RR2
```

Start with request-response, because it is the simplest. Add the others when you have a reason. One app can use all three.

## Check yourself

Which pattern fits? Decide first, then open the answer.

<details>
<summary>1. A customer opens the app and wants to see their past orders.</summary>

**Request-response.** The customer needs the answer now.

</details>

<details>
<summary>2. The map must show the rider moving, without the customer refreshing the page.</summary>

**Server push.** The app must hear about each change right away.

</details>

<details>
<summary>3. When an order is placed, the email, the invoice and the statistics must all be handled. The customer should not wait for them.</summary>

**Messaging.** There are many receivers, and the sender must not wait.

</details>

## Remember
- **Request-response:** ask and wait.
- **Server push:** the server speaks first.
- **Messaging:** leave a message with a broker, and carry on.
- These three are communication patterns. REST is an architectural style, gRPC is a framework, and Kafka is an event streaming platform.

**Next:** [API styles](01-api-styles.md): the three popular ways to do request-response. Pages on server push and messaging are coming.

## Look it up later

You don't need this part on a first read. Come back when you meet one of these names.

<details>
<summary>15 common names: what each one is, and its pattern</summary>

The middle column uses the words of the official source, where there is one.

**Request-response**

| Name | It is | In short |
|---|---|---|
| REST | An [architectural style](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) | Rules for designing an API (Application Programming Interface). An API that follows them is called *RESTful*. |
| gRPC | An [RPC framework](https://grpc.io/) | You install it, and it generates code and makes the calls |
| GraphQL | A [query language](https://spec.graphql.org/September2026/) and the runtime that executes it | The client lists the fields it wants |
| RPC (Remote Procedure Call) | A [model](https://www.rfc-editor.org/rfc/rfc5531) for calling a function on another machine | gRPC is a framework for it; JSON-RPC is a protocol for it |
| SOAP (no longer an acronym) | A [protocol](https://www.w3.org/TR/soap12-part1/) for exchanging structured information | Messages in XML (Extensible Markup Language) |
| MCP (Model Context Protocol) | An [open protocol](https://modelcontextprotocol.io/specification/latest) | Connects AI (artificial intelligence) apps to tools and data |

**Server push**

| Name | It is | In short |
|---|---|---|
| WebSocket | A [protocol](https://www.rfc-editor.org/rfc/rfc6455) | A two-way connection. Both sides can send at any time. Browsers offer it through the *WebSocket API*. |
| SSE (Server-Sent Events) | A web standard, [part of the HTML standard](https://html.spec.whatwg.org/multipage/server-sent-events.html) | A one-way stream from a server to a browser |
| Webhook | An HTTP callback | One service calls another's URL (web address) when something happens. HTTP is the Hypertext Transfer Protocol. |
| WebRTC (Web Real-Time Communication) | A [set of APIs and protocols](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API) | Direct audio, video and data between two browsers or devices (*peer-to-peer*). A server only helps to set up the call. |

**Messaging**

| Name | It is | In short |
|---|---|---|
| Apache Kafka | An [event streaming platform](https://kafka.apache.org/intro) | Stores and delivers streams of events. Its storage servers are called *brokers*. |
| MQTT (Message Queuing Telemetry Transport) | A [publish/subscribe messaging protocol](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html) | Lightweight; it suits small devices |
| AMQP (Advanced Message Queuing Protocol) | A [messaging protocol](https://docs.oasis-open.org/amqp/core/v1.0/os/amqp-core-overview-v1.0-os.html) | RabbitMQ, a message broker, supports it |
| Event-driven architecture | An [architecture style](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven) (some say *architecture pattern*) | Some programs announce events, and others react |

**Not a way to talk**

| Name | It is | In short |
|---|---|---|
| AsyncAPI | A [specification](https://www.asyncapi.com/docs/reference/specification/latest) | *Describes* message-driven APIs, so that people and tools can read them |

The [research note, §8](../../research/communication-styles.md#8-the-exact-industry-word-for-each-name-2026-12-26) has the source of each word.

</details>

<details>
<summary>Facts that surprise people</summary>

- **SOAP does not promise delivery.** SOAP 1.2 leaves reliable delivery out on purpose. A separate standard, WS-ReliableMessaging (Web Services Reliable Messaging), adds it.
- **WebRTC still needs a server.** Your app must carry the setup messages itself. If two devices can't reach each other directly, a relay server passes the data between them. That relay is called TURN (Traversal Using Relays around NAT). [NAT](../../00-foundations/01-how-a-request-travels.md#one-more-helper-your-home-router) is Network Address Translation.
- **SSE can break behind old proxies.** A proxy is a server in the middle, and some old ones drop quiet connections. The standard advises sending a small comment line about every 15 seconds.
- **AMQP 1.0 and AMQP 0-9-1 are different protocols.** They share ["nothing at the wire level"](https://www.rabbitmq.com/docs/protocols). RabbitMQ was built for 0-9-1, and its team now recommends 1.0 for new apps.

</details>

<details>
<summary>Where these group names come from</summary>

- [AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-integrating-microservices/communication-patterns.html) (Amazon Web Services) says "communication patterns", and names two: synchronous and asynchronous.
- [Microsoft](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/architect-microservice-container-applications/communication-in-microservice-architecture) and [microservices.io](https://microservices.io/patterns/communication-style/rpi.html) say "communication style". microservices.io lists Messaging as a pattern, and calls request-response Remote Procedure Invocation (RPI).
- "Server push" is a common web term, also called push technology. Putting it next to the other two as a third group is our choice. So are the three questions in the flowchart.

</details>

## Sources

<details>
<summary>All sources for this page</summary>

- [microservices.io: Remote Procedure Invocation](https://microservices.io/patterns/communication-style/rpi.html) and [Messaging](https://microservices.io/patterns/communication-style/messaging.html)
- [Enterprise Integration Patterns: Integration Styles](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IntegrationStylesIntro.html)
- [Fielding 2000, chapter 5: REST](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm), [grpc.io: About](https://grpc.io/about/) and [FAQ](https://grpc.io/docs/what-is-grpc/faq/), [GraphQL specification](https://spec.graphql.org/September2026/)
- [SOAP 1.2 Part 1](https://www.w3.org/TR/soap12-part1/) and [WS-ReliableMessaging 1.2](http://docs.oasis-open.org/ws-rx/wsrm/200702/wsrm-1.2-spec-os.html)
- [RFC 5531: RPC](https://www.rfc-editor.org/rfc/rfc5531), [JSON-RPC 2.0](https://www.jsonrpc.org/specification), [MCP specification](https://modelcontextprotocol.io/specification/latest)
- [Standard Webhooks](https://www.standardwebhooks.com/), [HTML: Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html), [RFC 6455: WebSocket](https://www.rfc-editor.org/rfc/rfc6455)
- [W3C WebRTC](https://www.w3.org/TR/webrtc/), [RFC 9429: JSEP](https://www.rfc-editor.org/rfc/rfc9429), [RFC 8656: TURN](https://www.rfc-editor.org/rfc/rfc8656)
- [Azure: Event-driven architecture style](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven)
- [MQTT 5.0](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html), [AMQP 1.0](https://docs.oasis-open.org/amqp/core/v1.0/os/amqp-core-overview-v1.0-os.html), [RabbitMQ: Protocols](https://www.rabbitmq.com/docs/protocols), [Apache Kafka: Introduction](https://kafka.apache.org/intro)
- [AWS: Communication patterns](https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-integrating-microservices/communication-patterns.html), [Microsoft: Communication in a microservice architecture](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/architect-microservice-container-applications/communication-in-microservice-architecture), [MDN: WebRTC API](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API), [RabbitMQ](https://www.rabbitmq.com/)
- [AsyncAPI 3.1.0](https://www.asyncapi.com/docs/reference/specification/latest)
- Full research note: [communication-styles.md](../../research/communication-styles.md)

</details>

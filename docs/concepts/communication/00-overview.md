---
title: "Communication styles: request-response, server push, messaging"
prerequisites: [How a request travels]
grounds: [communication style, request-response, server push, messaging, broker]
---

# Communication styles: request-response, server push, messaging

An app is made of programs that talk to each other. Your phone talks to a server. That server talks to other servers. There are three basic ways to do it, and this page explains each one.

## The big idea

Two words are easy to mix up:

- A **pattern** is a *way* to talk. Example: "leave a message and carry on".
- A **technology** is something you *use* to talk that way. Example: Apache Kafka.

In real life, leaving a message for someone is a *way* to talk. A sticky note or voicemail is what you *use* to do it. In the same way, messaging is a pattern, and Kafka is one technology for it.

There are many technologies, but only **three basic patterns**. Learn the patterns first. When you meet a new technology, you only need to ask: "Which pattern is it for?"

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
- **Good:** simple. You ask, and you get the answer.
- **Cost:** both programs must be running at the same time.
- **Technologies for it:** REST (Representational State Transfer), gRPC ("gRPC Remote Procedure Calls"), GraphQL.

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
- **Technologies for it:** SSE (Server-Sent Events), webhooks, WebSocket.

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

- A **broker** sits in the middle and holds the messages. In the restaurant, it is the rail where the order tickets hang.
- **Good:** the sender doesn't wait. If the receiver is down for a while, the message waits for it.
- **Cost:** the broker is one more system to run, and it must almost never fail.
- **Technologies for it:** Apache Kafka, RabbitMQ.
- **Kafka is a little different:** a cook takes a ticket, and it is gone. Kafka [keeps each message](https://kafka.apache.org/intro) for a set time, even after someone reads it. So many programs can read the same one.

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
- These are patterns. REST, WebSocket and Kafka are technologies that use them.

**Next:** [API styles](01-api-styles.md): the three popular ways to do request-response. Pages on server push and messaging are coming.

## Look it up later

You don't need this part on a first read. Come back when you meet one of these names.

<details>
<summary>15 common names, and the pattern each one is for</summary>

**Request-response**

| Name | What it is |
|---|---|
| GraphQL | A query language for APIs (Application Programming Interfaces) |
| gRPC | An RPC framework |
| MCP (Model Context Protocol) | An open protocol that connects AI (artificial intelligence) apps to tools and data |
| REST | An architectural style |
| RPC (Remote Procedure Call) | A family of protocols: calling a function on another machine |
| SOAP (no longer an acronym) | A protocol for exchanging structured information |

**Server push**

| Name | What it is |
|---|---|
| SSE | A simple one-way stream from a server to a browser |
| Webhooks | HTTP (Hypertext Transfer Protocol) calls that one service makes to another when something happens |
| WebRTC (Real-Time Communication in Browsers) | Direct audio, video and data between two browsers or devices. This is peer-to-peer: a server only helps to set up the call. |
| WebSocket | A two-way connection. Both sides can send at any time. |

**Messaging**

| Name | What it is |
|---|---|
| AMQP (Advanced Message Queuing Protocol) | A binary protocol for business messaging |
| Apache Kafka | A platform that stores and delivers streams of events |
| Event-driven architecture | A way to design a system: some programs announce events, others react |
| MQTT (Message Queuing Telemetry Transport) | A lightweight publish/subscribe protocol. It suits small devices. |

**Not a way to talk**

| Name | What it is |
|---|---|
| AsyncAPI | A format for *describing* message-driven APIs |

The [research note, §7](../../research/communication-styles.md#7-classification-of-the-15-derived-from-15) cites each row.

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

- [microservices.io](https://microservices.io/patterns/communication-style/rpi.html) uses the term "communication style". It calls request-response Remote Procedure Invocation (RPI).
- "Server push" as a group name is ours. So are the three questions in the flowchart.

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
- [AsyncAPI 3.1.0](https://www.asyncapi.com/docs/reference/specification/latest)
- Full research note: [communication-styles.md](../../research/communication-styles.md)

</details>

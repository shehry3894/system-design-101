---
title: How a request travels
prerequisites: [what a website is, what a browser is]
grounds: [IP address, private address, NAT, domain name, registrar, registry, resolver, TTL, TCP, port, TLS, ALPN, HTTP request, gateway]
---

# How a request travels

**Lesson 1** · [All lessons](../../README.md#start-here)

You type `google.com` and a page appears. This page shows what happens in between.

## The big idea

Your browser does four things, in this order. It is like ordering food by phone:

| Step | The browser | Ordering by phone |
|---|---|---|
| 1. Find | Looks up the server's address | You look up the restaurant's number |
| 2. Connect | Opens a connection to that address | You dial, and someone picks up |
| 3. Secure | Checks who answered and makes the line private | You make sure it is really the restaurant, and nobody else can listen |
| 4. Ask | Requests the page | You place your order |

```mermaid
flowchart LR
    accTitle: The four steps of a web request
    accDescr: The browser finds the address, connects, secures the connection, then asks for the page. The request arrives at a gateway, which passes it to one of many servers.

    A["1. Find<br/>the address"] --> B["2. Connect"] --> C["3. Secure"] --> D["4. Ask<br/>for the page"] --> G["Gateway<br/>(front door)"]
    G --> S1["Server"]
    G --> S2["Server"]
```

If you remember only this picture, you have the main point. The rest of the page explains each step.

## Step 1: Find the address

Computers find each other by number, not by name. That number is an **IP address** (Internet Protocol address), such as `142.250.75.46`.

**DNS** (Domain Name System) turns a name into its IP address. Your computer doesn't search by itself. It asks a helper called a **DNS resolver**, and the resolver asks around:

```mermaid
sequenceDiagram
    accTitle: How a resolver finds google.com
    accDescr: The browser asks the resolver for google.com's address. The resolver asks a root server, which points to the .com servers. Those point to Google's DNS servers, which give the address. The resolver remembers the answer and passes it to the browser.

    participant B as Browser
    participant R as Resolver
    participant Root as Root server
    participant C as .com server
    participant G as Google's DNS server

    B->>R: Where is google.com?
    R->>Root: Where is google.com?
    Root-->>R: Ask the .com servers
    R->>C: Where is google.com?
    C-->>R: Ask Google's DNS servers
    R->>G: Where is google.com?
    G-->>R: Here is the address
    Note over R: Remembers it for a while
    R-->>B: Here is the address
```

Read it as "ask someone who knows more". Each server either knows the answer or points to a server that is closer to it.

The resolver does not repeat this walk every time. It keeps the answer for a set number of seconds, called the **TTL** (time to live). Keeping a copy like this is called **caching**.

<details>
<summary>Go deeper: who runs these servers?</summary>

- The last part of a name, such as `.com`, is a **TLD** (top-level domain). The organization that runs a TLD is its **registry**.
- You buy a name from a **registrar**, a shop that works with the registries. That purchase is why `google.com` exists. See [ICANN's explanation](https://www.icann.org/resources/pages/domain-name-registration-process-2023-11-02-en). ICANN is the Internet Corporation for Assigned Names and Numbers.
- There are two resolvers. A small *stub* resolver on your computer passes the question on. A *recursive* resolver elsewhere does the walk above.

</details>

## Step 2: Connect

The browser now has the address. It opens a connection with **TCP** (Transmission Control Protocol).

TCP makes sure that data arrives complete and in order. It starts with a short greeting, called the **three-way handshake**:

1. Browser: "Can we talk?" (`SYN`)
2. Server: "Yes. Can you hear me?" (`SYN-ACK`)
3. Browser: "Yes." (`ACK`)

One machine can run many programs, so the browser also gives a **port**: a number that picks the program. Secure websites use port 443. If the IP address is a building, the port is the door number inside it.

## Step 3: Secure

Data crosses many networks on its way. **TLS** (Transport Layer Security) protects it. During the TLS handshake:

- The server proves who it is with a **certificate**.
- Both sides agree on secret keys, so that nobody in between can read or change the data.

In TLS 1.3 this takes one round trip: one message there and one back. Then the browser can send its request.

## Step 4: Ask

The browser sends a request in **HTTP** (Hypertext Transfer Protocol). The simplest one looks like this:

```text
GET / HTTP/1.1
Host: google.com
```

`GET` means "send me this". `/` is the home page. `Host` says which website you want, because one server can host many.

HTTP sent over TLS is called **HTTPS**. That is the `https://` in the address bar.

### Who receives it?

Usually not the server that builds the page. The request reaches a **gateway** first: a front door that passes each request to one of many servers behind it. Spreading requests this way is called **load balancing**.

At work you will hear three names for this front door: **reverse proxy** (the general word), **load balancer** (when its main job is to spread requests) and **API gateway** (when it also does jobs for an API, such as checking logins). API means Application Programming Interface.

In real life, a host at a busy restaurant greets every guest and sends each one to a free table.

## One more helper: your home router

Your laptop has a **private address**, such as `192.168.1.20`. It only works inside your home, like a room number inside a hotel. Nobody outside can reply to it.

So your router uses **NAT** (Network Address Translation):

1. On the way out, it replaces your private address with its own public one, and writes down the swap.
2. When the reply comes back, it reads its notes and hands the reply to your laptop.

## Try it

Run these in a terminal. Each one shows part of the journey.

| Command | What it shows |
|---|---|
| `dig google.com +trace` | Step 1: root servers, then `.com`, then Google's servers, then the address |
| `curl -v https://google.com` | Steps 2, 3 and 4 |
| `traceroute google.com` | The routers on the way. The first is usually your home router. |

<details>
<summary>How to read the <code>curl -v</code> output</summary>

| Look for | Meaning |
|---|---|
| `Connected to google.com (<IP>) port 443` | Step 2: the TCP connection is open |
| `SSL connection using TLSv1.3` | Step 3: the line is secure. SSL is the old name for TLS. |
| `ALPN: server accepted h2` | The two sides chose HTTP version 2. ALPN (Application-Layer Protocol Negotiation) is how they choose, inside the TLS handshake. |
| `:method: GET`, `:path: /`, `:authority: google.com` | Step 4: HTTP/2's way of writing `GET /` and `Host: google.com` |
| `HTTP/2 301` and `location: https://www.google.com/` | Google answers "this moved to `www.google.com`". A browser goes there by itself. |

On some computers the TLS lines contain `(304)`. That is not an HTTP status. It is how [curl prints](https://github.com/curl/curl/blob/curl-8_7_1/lib/vtls/openssl.c) TLS 1.3's version number, 0x0304.

</details>

<details>
<summary>If <code>dig</code> stops at <code>Received 17 bytes</code></summary>

The reply was empty. A device on your network answered in the root server's place. Ask [a root server](https://www.iana.org/domains/root/servers) directly, over TCP:

```bash
dig +trace +tcp @198.41.0.4 google.com
```

</details>

<details>
<summary>How to read the <code>traceroute</code> output</summary>

Each line is one router on the way. The three times are three separate tests of that router. A `*` means that no reply came in time.

</details>

## Check yourself

Answer in your own words, then open the answer.

<details>
<summary>1. You visit the same site twice in one minute. Which part of step 1 can be skipped the second time?</summary>

The walk from the root server to Google's DNS server. The resolver still has the answer, as long as its TTL has not run out.

</details>

<details>
<summary>2. Why does step 3 come before step 4?</summary>

So the request itself is protected. If the browser asked first, anyone on the way could read the request.

</details>

<details>
<summary>3. Two laptops at home open the same website. How does each reply reach the right laptop?</summary>

The router wrote down each swap when the requests went out. It looks up its notes when the replies come back.

</details>

## Remember
- **Find, connect, secure, ask.** That is DNS, TCP, TLS, HTTP.
- A resolver remembers an address until its TTL runs out.
- A gateway takes the request first and passes it to one of many servers.

## Where you are now

- **You can now:** explain what happens between typing an address and getting a page.
- **The next question:** your request has reached a server. That server often needs other programs to do its work. How do programs talk to each other?

**Next:** [Lesson 2: Communication patterns](../concepts/communication/00-overview.md). There are three basic ones, and you have already seen the first: ask and wait.

## Look it up later

Skip this part on a first read.

<details>
<summary>What about HTTP/3?</summary>

The newest version, HTTP/3, uses [QUIC](https://www.rfc-editor.org/rfc/rfc9114) instead of TCP. QUIC has TLS 1.3 built in, so steps 2 and 3 happen together. The big idea stays the same.

</details>

## Sources

<details>
<summary>All sources for this page</summary>

An RFC (Request for Comments) is an official internet standards document.

- [RFC 1918: private addresses](https://www.rfc-editor.org/rfc/rfc1918)
- [RFC 3022: traditional NAT](https://www.rfc-editor.org/rfc/rfc3022)
- [ICANN: the domain name registration process](https://www.icann.org/resources/pages/domain-name-registration-process-2023-11-02-en)
- [RFC 1034: DNS concepts](https://www.rfc-editor.org/rfc/rfc1034)
- [RFC 1035: DNS implementation](https://www.rfc-editor.org/rfc/rfc1035)
- [RFC 9499: DNS terminology](https://www.rfc-editor.org/rfc/rfc9499)
- [RFC 9293: TCP](https://www.rfc-editor.org/rfc/rfc9293)
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446) and [RFC 7301: ALPN](https://www.rfc-editor.org/rfc/rfc7301)
- [RFC 9110: HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110), [RFC 9112: HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112), [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113) and [RFC 9114: HTTP/3](https://www.rfc-editor.org/rfc/rfc9114)
- Tools: [IANA Root Servers](https://www.iana.org/domains/root/servers), [curl manual](https://curl.se/docs/manpage.html), [curl source, `openssl.c`](https://github.com/curl/curl/blob/curl-8_7_1/lib/vtls/openssl.c); `man dig`, `man traceroute`
- Full research notes: [how-a-request-travels.md](../research/how-a-request-travels.md)

</details>

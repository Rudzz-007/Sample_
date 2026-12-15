import React from 'react';
import {items,weights,prices,times} from './catalog.js';
"use client";
import { useState, useEffect, useRef } from "react";
import {
  motion as M,
  MotionConfig,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  ShoppingBag,
  Utensils,
  Menu,
  X,
  Bean,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Check,
  Flame,
  Droplets,
  Wheat,
  MapPin,
  Play,
  Pause,
  Clock,
  Send,
} from "lucide-react";
const ease = [0.22, 1, 0.36, 1],
  links = {
    "Our Craft": "craft",
    "Seasonal Pour": "season",
    Menu: "menu",
    Origins: "origins",
    "Visit Us": "visit",
  };
const specials = [
  items[2][0],
  items[0][3],
  items[2][1],
  items[1][0],
  items[0][2],
];
const money = (n) => "₹" + n.toLocaleString("en-IN");
function Logo() {
  return (
    <a className="logo flex items-center gap-3" href="#home">
      <svg viewBox="0 0 64 60" width="53" aria-hidden>
        <g stroke="currentColor" fill="none">
          {Array.from({ length: 25 }, (_, i) => (
            <path
              key={i}
              d={"M32 10V" + (i % 2 ? 5 : 1)}
              transform={"rotate(" + (i * 10 - 120) + " 32 32)"}
            />
          ))}
          <path
            d="M10 53H23M15 53L32 12L49 53M25 53H54M22 38H42M29 20L43 53H49L32 12Z"
            strokeWidth="1.5"
          />
          <path d="M32 12L49 53H43L29 20Z" fill="currentColor" />
        </g>
      </svg>
      <span>
        AURELIA<small>ROASTERS</small>
      </span>
    </a>
  );
}
function Loader() {
  const [pct, set] = useState(0),
    reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const start = performance.now();
    let f;
    function loop(t) {
      let p = Math.min(100, Math.floor((t - start) / 10));
      set(p);
      if (p < 100) f = requestAnimationFrame(loop);
    }
    f = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(f);
  }, [reduce]);
  return (
    <div className={"loader " + (pct === 100 ? "done" : "")}>
      <i />
      <i />
      <div>
        <svg viewBox="0 0 60 60" width="64">
          <path
            d="M42 6C15 -1 -10 49 17 55S72 14 42 6ZM42 6C19 17 42 41 17 55"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            pathLength="1"
          />
        </svg>
        {String(pct).padStart(2, "0")}%
      </div>
    </div>
  );
}
function Magnet({ children, ...props }) {
  const x = useSpring(0),
    y = useSpring(0),
    reduce = useReducedMotion();
  return (
    <M.a
      {...props}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        let b = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - b.x - b.width / 2) * 0.11);
        y.set((e.clientY - b.y - b.height / 2) * 0.18);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </M.a>
  );
}
function Cursor() {
  const ref = useRef();
  useEffect(() => {
    function move(e) {
      let el = ref.current;
      el.style.transform =
        "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      el.firstChild.textContent =
        e.target.closest("[data-label]")?.dataset.label || "";
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="cursor" aria-hidden ref={ref}>
      <span />
    </div>
  );
}
function BrewStatus() {
  const [bean, set] = useState(0);
  useEffect(() => {
    function update() {
      set(Math.floor(Date.now() / 3600000) % 3);
    }
    update();
    let t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, []);
  return (
    <a
      className="status"
      href="#origins"
      title={"Currently brewing " + items[1][bean][0]}
    >
      <i />
      Currently Brewing<span>{items[1][bean][0]}</span>
    </a>
  );
}
function Hero() {
  const [slide, set] = useState(0),
    ref = useRef(),
    reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (reduce || paused) return;
    const timer = window.setTimeout(() => set((current) => (current + 1) % 3), 5000);
    return () => window.clearTimeout(timer);
  }, [slide, paused, reduce]);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(p, [0, 1], [1, 1.12]),
    y = useTransform(p, [0, 1], [0, -165]),
    slow = useTransform(p, [0, 1], [0, -85]);
  return (
    <section id="home" className="hero" ref={ref}>
      <M.div className="photos" style={reduce ? {} : { scale }}>
        {["hero", "roast", "beans"].map((n, i) => (
          <img
            key={n}
            className={slide === i ? "show" : ""}
            src={"/" + n + ".jpg"}
            alt={
              [
                "Hand pouring coffee through a paper filter",
                "Fresh coffee leaving the roasting drum",
                "Roasted beans",
              ][i]
            }
            aria-hidden={slide !== i}
          />
        ))}
      </M.div>
      {[y, slow].map((v, i) => (
        <M.div className="dust" key={i} style={reduce ? {} : { y: v }}>
          {Array.from({ length: 13 }, (_, j) => (
            <i
              key={j}
              style={{
                left: 47 + ((j * 13 + i * 7) % 52) + "%",
                top: 19 + ((j * 17 + i * 11) % 79) + "%",
                animationDelay: -j * 0.8 + "s",
              }}
            />
          ))}
        </M.div>
      ))}
      <div className="intro">
        <BrewStatus />
        <h1>
          {["Crafted in Shadow,", "Poured in Gold"].map((s, i) => (
            <span key={s}>
              <M.b
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: reduce ? 0 : 1,
                  delay: reduce ? 0 : 1.05 + i * 0.13,
                  ease,
                }}
              >
                {s}
              </M.b>
            </span>
          ))}
        </h1>
        <div className="actions flex flex-wrap gap-4">
          <Magnet href="#visit" className="btn">
            <CalendarDays />
            Reserve a Tasting
          </Magnet>
          <Magnet href="#origins" className="btn outlineBtn">
            <Bean />
            Order Beans
          </Magnet>
        </div>
      </div>
      <div className="base flex justify-end items-center">
        <div className="slider flex items-center gap-3">
          <span>0{slide + 1}</span>
          <div>
            <i style={{ width: ((slide + 1) * 100) / 3 + "%" }} />
          </div>
          <span>03</span>
          {!reduce && (
            <button
              className="round"
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          )}
          {[-1, 1].map((d) => (
            <button
              key={d}
              className="round"
              aria-label={d === 1 ? "Next photo" : "Previous photo"}
              onClick={() => set((slide + d + 3) % 3)}
            >
              {d === 1 ? <ChevronRight /> : <ChevronLeft />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Ticker() {
  let ref = useRef(),
    reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    let a = ref.current.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
        { duration: 34000, iterations: Infinity },
      ),
      last = scrollY,
      t;
    function move() {
      a.playbackRate = 1 + Math.min(1.8, Math.abs(scrollY - last) / 35);
      last = scrollY;
      clearTimeout(t);
      t = setTimeout(() => (a.playbackRate = 1), 140);
    }
    window.addEventListener("scroll", move);
    return () => {
      clearTimeout(t);
      a.cancel();
      window.removeEventListener("scroll", move);
    };
  }, [reduce]);
  return (
    <div className="ticker">
      <div ref={ref}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i}>
            SINGLE ORIGIN • SMALL BATCH • VELVET CREMA • ARTISAN PASTRIES •{" "}
          </span>
        ))}
      </div>
    </div>
  );
}
function Craft() {
  const [open, set] = useState(-1);
  return (
    <section id="craft" className="wrap">
      <h2>
        Our <em>Craft</em>
      </h2>
      <div className="craft">
        {[
          [
            Flame,
            "The roast curve",
            "roast",
            "We ease the heat after first crack, building caramel sweetness before the beans leave the drum at 204°C.",
          ],
          [
            Droplets,
            "Water chemistry",
            "hero",
            "Charcoal filtration removes chlorine. We balance calcium and magnesium for a clean, sweet cup.",
          ],
          [
            Wheat,
            "Sourdough layers",
            "bakery",
            "A slow overnight ferment gives our butter croissants a delicate tang and a crisp, golden shell.",
          ],
        ].map(([Icon, name, img, copy], i) => (
          <button
            data-label="EXPLORE"
            aria-expanded={open === i}
            className={open === i ? "expanded" : ""}
            key={name}
            onClick={() => set(open === i ? -1 : i)}
            style={{
              backgroundImage:
                "linear-gradient(0deg,#0e0b09 0%,#10090377 70%),url(/" +
                img +
                ".jpg)",
            }}
          >
            <Icon />
            <h3>{name}</h3>
            <div>
              <p>{copy}</p>
            </div>
            <Plus />
          </button>
        ))}
      </div>
    </section>
  );
}
function Seasonal({ add }) {
  const ref = useRef(),
    row = useRef(),
    [width, set] = useState(0),
    reduce = useReducedMotion();
  useEffect(() => {
    const measure = () =>
      set(row.current.scrollWidth - document.documentElement.clientWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const x = useTransform(p, [0, 1], [0, -width]);
  return (
    <section
      id="season"
      ref={ref}
      style={{ height: reduce ? "auto" : "calc(100svh + " + width + "px)" }}
    >
      <div className="pin">
        <h2>
          The Seasonal <em>Pour</em>
        </h2>
        <M.div className="track" ref={row} style={reduce ? {} : { x }}>
          {specials.map((item) => (
            <button
              data-label="TASTE"
              key={item[0]}
              onClick={() => add(item)}
              onPointerMove={(e) => {
                if (reduce || e.pointerType !== "mouse") return;
                let el = e.currentTarget,
                  r = el.getBoundingClientRect();
                el.style.transform =
                  "perspective(900px) rotateY(" +
                  ((e.clientX - r.x) / r.width - 0.5) * 10 +
                  "deg) rotateX(" +
                  (0.5 - (e.clientY - r.y) / r.height) * 9 +
                  "deg)";
              }}
              onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
            >
              <img src={"/" + item[3] + ".jpg"} alt="" />
              <div>
                <h3>{item[0]}</h3>
                <p>{item[1]}</p>
                <strong>
                  {money(item[2])} <Plus />
                </strong>
              </div>
            </button>
          ))}
        </M.div>
        <M.div className="progress" style={{ scaleX: p }} />
      </div>
    </section>
  );
}
function CafeMenu({ add }) {
  const [tab, set] = useState(0);
  return (
    <section className="wrap" id="menu">
      <h2>
        House <em>Menu</em>
      </h2>
      <div className="tabs flex flex-wrap">
        {["Espresso Bar", "Pour-Over", "Signature Cold Brews", "Bakery"].map(
          (n, i) => (
            <button aria-pressed={tab === i} key={n} onClick={() => set(i)}>
              {n}
              {tab === i && <M.i layoutId="underline" />}
            </button>
          ),
        )}
      </div>
      <M.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {items[tab].map((item) => (
          <div key={item[0]} className="item">
            <img alt="" src={"/" + item[3] + ".jpg"} />
            <div>
              <h3>{item[0]}</h3>
              <p>{item[1]}</p>
            </div>
            <strong>{money(item[2])}</strong>
            <button className="btn outlineBtn" onClick={() => add(item)}>
              Add to Order <Plus />
            </button>
          </div>
        ))}
      </M.div>
    </section>
  );
}
function Choices({ values, value, set }) {
  return (
    <div className="choices flex flex-wrap gap-2">
      {values.map((s, i) => (
        <button
          key={s}
          type="button"
          aria-pressed={value === i}
          onClick={() => set(i)}
        >
          {value === i && <M.div layoutId={"bg" + values[0]} />}
          <span>{s}</span>
        </button>
      ))}
    </div>
  );
}
function Origins({ add }) {
  const [o, set] = useState(0),
    [w, weight] = useState(0),
    bean = items[1][o],
    price = prices[o][w];
  const points = (arr) =>
    arr
      .map((v, i) =>
        [
          180 + v * 9 * Math.sin(i * 1.257),
          130 - v * 9 * Math.cos(i * 1.257),
        ].join(","),
      )
      .join(" ");
  return (
    <section id="origins" className="wrap split">
      <div>
        <h2>
          Single <em>Origins</em>
        </h2>
        {items[1].map(([name, notes], i) => (
          <button
            className="origin"
            aria-pressed={i === o}
            onClick={() => set(i)}
            key={name}
          >
            <h3>{name}</h3>
            <p>{notes}</p>
          </button>
        ))}
        <Choices values={weights} value={w} set={weight} />
        <div className="flex items-center gap-6 mt-6">
          <button
            className="btn"
            onClick={() =>
              add([bean[0] + " · " + weights[w], bean[1], price, "beans"])
            }
          >
            <ShoppingBag />
            Add to Order
          </button>
          <div className="price">
            <M.strong key={price} initial={{ y: "100%" }} animate={{ y: 0 }}>
              {money(price)}
            </M.strong>
          </div>
        </div>
      </div>
      <div className="chart panel">
        <h3>Flavor profile</h3>
        <svg viewBox="0 0 360 250">
          {[2, 4, 6, 8, 10].map((v) => (
            <polygon
              key={v}
              points={points(Array(5).fill(v))}
              stroke="#ebd5b947"
              fill="none"
            />
          ))}
          {["Aroma", "Acidity", "Body", "Sweetness", "Finish"].map((s, i) => (
            <text
              key={s}
              textAnchor="middle"
              x={180 + 134 * Math.sin(i * 1.257)}
              y={134 - 118 * Math.cos(i * 1.257)}
            >
              {s}
            </text>
          ))}
          <M.polygon
            animate={{
              points: points(
                [
                  [10, 9, 4, 7, 6],
                  [7, 6, 7, 10, 8],
                  [6, 3, 10, 5, 10],
                ][o],
              ),
            }}
            fill="#d48c4644"
            stroke="#d48c46"
            strokeWidth="2"
          />
        </svg>
        <p>Roast level · {["Light", "Medium", "Dark"][o]}</p>
        <div className="gauge">
          <M.div animate={{ scaleX: [0.25, 0.55, 0.9][o] }} />
        </div>
      </div>
    </section>
  );
}
function Counter({ value, change, min = 0, max = 99 }) {
  return (
    <div className="counter flex items-center gap-3">
      <button
        type="button"
        className="round"
        aria-label="Decrease"
        disabled={value <= min}
        onClick={() => change(-1)}
      >
        <Minus />
      </button>
      {value}
      <button
        type="button"
        className="round"
        disabled={value >= max}
        aria-label="Increase"
        onClick={() => change(1)}
      >
        <Plus />
      </button>
    </div>
  );
}
function Submit({ kind, details, label, onDone, onType }) {
  const [status, set] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const contact = e.currentTarget.contact.value.trim();
        if (!contact) return;
        set("busy");
        try {
          let r = await fetch("/api", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ kind, contact, details }),
          });
          if (r.status === 409) {
            set("full");
            return;
          }
          if (!r.ok) throw Error();
          onDone((await r.json()).id);
          set("");
        } catch {
          set("error");
        }
      }}
    >
      {kind === "order" && (
        <fieldset disabled={status === "busy"} className="mb-3">
          <legend className="mb-3 font-medium">How would you like your order?</legend>
          <div className="grid grid-cols-2 gap-3">
            {["Dine In", "Take Away"].map((type) => (
              <label className="order-option" key={type}>
                <input type="radio" name="orderType" required value={type}
                  checked={details.orderType === type} onChange={() => onType(type)} />
                {type === "Dine In" ? <Utensils size={18}/> : <ShoppingBag size={18}/>}
                {type}
              </label>
            ))}
          </div>
          <p className="text-sm">Indiranagar · Pay at the café</p>
        </fieldset>
      )}
      <input
        name="contact"
        maxLength="140"
        required
        type={kind === "newsletter" ? "email" : "text"}
        placeholder={kind === "newsletter" ? "Email address" : "Your name"}
        aria-label={kind === "newsletter" ? "Email address" : "Your name"}
      />
      <button className="btn" disabled={status === "busy"} aria-label={label}>
        {status === "busy" ? (
          "Saving…"
        ) : kind === "newsletter" ? (
          <Send />
        ) : (
          label
        )}
      </button>
      {status === "full" && (
        <p role="alert">This time is fully booked. Choose another time.</p>
      )}
      {status === "error" && (
        <p role="alert">Couldn’t save. Please try again.</p>
      )}
    </form>
  );
}
function Success({ children }) {
  return (
    <M.div
      role="status"
      className="success"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      <Check />
      {children}
    </M.div>
  );
}
function Visit() {
  const [dates, setDates] = useState([]),
    [d, date] = useState(0),
    [t, time] = useState(0),
    [g, guests] = useState(2),
    [id, set] = useState("");
  useEffect(() => {
    setDates(
      Array.from({ length: 7 }, (_, i) =>
        new Date(Date.now() + (i + 1) * 86400000).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          timeZone: "Asia/Kolkata",
        }),
      ),
    );
  }, []);

  return (
    <section className="wrap split" id="visit">
      <div>
        <h2>
          Reserve a <em>Tasting</em>
        </h2>
        <p>
          Three single origins, brewed side by side. Join us at the tasting
          table for a guided flight.
        </p>
        <p>45 minutes · ₹600 per guest · Pay at the café</p>
      </div>
      <div className="panel booking">
        {id ? (
          <Success>
            <h3>Table reserved</h3>
            <p>
              {dates[d]} · {times[t]} · {g} guest{g === 1 ? "" : "s"}
            </p>
            <p>Reservation #{id}</p>
            <button className="btn" onClick={() => set("")}>
              Book another
            </button>
          </Success>
        ) : (
          <>
            <h3>Choose a date</h3>
            <Choices values={dates} value={d} set={date} />
            <h3>
              Time <small>IST</small>
            </h3>
            <Choices values={times} value={t} set={time} />
            <div className="flex items-center justify-between">
              <h3>Guests</h3>
              <Counter
                min={1}
                max={6}
                value={g}
                change={(n) => guests(g + n)}
              />
            </div>
            <Submit
              kind="reservation"
              label={"Confirm · " + money(g * 600)}
              details={{
                date: dates[d],
                year: new Date(
                  Date.now() + (d + 1) * 86400000,
                ).toLocaleDateString("en-GB", {
                  year: "numeric",
                  timeZone: "Asia/Kolkata",
                }),
                time: times[t],
                guests: g,
              }}
              onDone={set}
            />
          </>
        )}
      </div>
    </section>
  );
}
function Footer() {
  const [ok, set] = useState(false);
  return (
    <footer>
      <div className="foot">
        <div>
          <h3>
            <Clock />
            Opening hours
          </h3>
          <p>Mon – Fri · 8 am – 8 pm</p>
          <p>Sat – Sun · 9 am – 9 pm</p>
        </div>
        <a
          href="https://maps.google.com/?q=12th+Main+Indiranagar+Bengaluru"
          target="_blank"
          rel="noreferrer"
        >
          <h3>
            <MapPin />
            Find us
          </h3>
          <p>12th Main, Indiranagar, Bengaluru</p>
          <div className="map">
            <span>12th Main Rd</span>
            <MapPin />
          </div>
        </a>
        <div>
          <h3>Roastery letters</h3>
          <p>New harvests and tasting dates.</p>
          {ok ? (
            <Success>You're on the list.</Success>
          ) : (
            <Submit
              kind="newsletter"
              label="Subscribe"
              details={{ list: "roastery" }}
              onDone={() => set(true)}
            />
          )}
        </div>
      </div>
      <div className="word">AURELIA ROASTERS</div>
    </footer>
  );
}
function Drawer({ cart, update, close }) {
  const dialog = useRef(),
    [id, set] = useState(""),
    [orderType, setOrderType] = useState(""),
    total = cart.reduce((s, a) => s + a.price * a.qty, 0);
  useEffect(() => {
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      aria-label="Your order"
    >
      <M.div initial={{ x: "100%" }} animate={{ x: 0 }}>
        <div className="flex justify-between items-center mb-8">
          <h3>Your order</h3>
          <button className="round" onClick={close} aria-label="Close cart">
            <X />
          </button>
        </div>
        {id ? (
          <Success>
            <h3>Order received</h3>
            <p>{orderType} · #{id}</p>
            <p>Show this number and pay at the counter.</p>
            <button className="btn" onClick={close}>
              Done
            </button>
          </Success>
        ) : cart.length ? (
          <>
            {cart.map((a) => (
              <div className="line" key={a.name}>
                <img src={"/" + a.img + ".jpg"} alt="" />
                <div>
                  <div>{a.name}</div>
                  <Counter
                    value={a.qty}
                    change={(n) =>
                      update(
                        cart
                          .map((b) => (b === a ? { ...a, qty: a.qty + n } : b))
                          .filter((b) => b.qty),
                      )
                    }
                  />
                </div>
                <strong>{money(a.qty * a.price)}</strong>
              </div>
            ))}
            <div className="flex justify-between my-8">
              <span>Subtotal</span>
              <strong>{money(total)}</strong>
            </div>
            <Submit
              label="Place Order"
              kind="order"
              onType={setOrderType}
              details={{ cart, total, orderType }}
              onDone={(id) => {
                set(id);
                update([]);
              }}
            />
            <button className="mt-5 underline" onClick={close}>
              Continue browsing
            </button>
          </>
        ) : (
          <>
            <p>Your bag is empty.</p>
            <a className="btn mt-6" href="#menu" onClick={close}>
              View menu
            </a>
          </>
        )}
      </M.div>
    </dialog>
  );
}
export default function Home() {
  const [cart, change] = useState([]),
    [open, show] = useState(false),
    [nav, toggle] = useState(false),
    [compact, set] = useState(false);
  useEffect(() => {
    try {
      change(JSON.parse(localStorage.aurelia || "[]"));
    } catch {}
    function scroll() {
      set(scrollY > 35);
    }
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  function update(c) {
    change(c);
    try {
      localStorage.aurelia = JSON.stringify(c);
    } catch {}
  }
  function add([name, , price, img]) {
    update(
      cart.some((a) => a.name === name)
        ? cart.map((a) => (a.name === name ? { ...a, qty: a.qty + 1 } : a))
        : [...cart, { name, qty: 1, price, img }],
    );
  }
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.6, ease }}>
      <Loader />
      <Cursor />
      <header className={compact || nav ? "compact" : ""}>
        <Logo />
        <nav className={nav ? "mobile" : ""}>
          {Object.entries(links).map(([label, id]) => (
            <a key={id} href={"#" + id} onClick={() => toggle(false)}>
              {label}
            </a>
          ))}
        </nav>
        <button
          className="bag"
          aria-label="Open cart"
          onClick={() => {
            show(true);
            toggle(false);
          }}
        >
          <ShoppingBag />
          Cart <b>{cart.reduce((s, a) => s + a.qty, 0)}</b>
        </button>
        <button
          className="hamburger"
          aria-label="Toggle navigation"
          aria-expanded={nav}
          onClick={() => toggle(!nav)}
        >
          {nav ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <Hero />
        <Ticker />
        <Craft />
        <Seasonal add={add} />
        <CafeMenu add={add} />
        <Origins add={add} />
        <Visit />
      </main>
      <Footer />
      {open && <Drawer cart={cart} update={update} close={() => show(false)} />}
    </MotionConfig>
  );
}

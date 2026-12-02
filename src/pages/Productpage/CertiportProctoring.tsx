import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  CalendarCheck,
  CheckCircle,
  ClipboardList,
  IdCard,
  Minus,
  MonitorCheck,
  Plus,
  ShieldCheck,
  ShoppingCart,
  UserPlus,
} from "lucide-react";
import Footer from "@/components/footer/Footer";
import api from "@/services/api";
import { useAuth } from "@/components/auth/AuthContext";
import { useCart } from "@/components/cart/CartContext";

// Backend course record that holds the price. The cart, checkout and
// purchase report all read it the same way as every other product.
const COURSE_CODE = "CERTIPORT-PROCTORING-101";
const PACKAGE_TYPE = "Exam Voucher";
const DEFAULT_PRICE = 500;

const LOGO =
  "https://etrain.blr1.cdn.digitaloceanspaces.com/partnerslogo/CertiportPearsonLogo.png";

type Message = { kind: "success" | "warning" | "error"; text: string };

const INCLUDED = [
  {
    icon: ShieldCheck,
    title: "Authorized exam administration",
    text: "Your exam is administered by a Certiport Authorized Testing Center (CATC) proctor.",
  },
  {
    icon: MonitorCheck,
    title: "Exam seat and setup",
    text: "A prepared testing workstation with the Certiport Console ready for your exam.",
  },
  {
    icon: ClipboardList,
    title: "Support during the exam",
    text: "The proctor handles any issue during testing, including resuming an interrupted exam.",
  },
  {
    icon: BadgeCheck,
    title: "Results on your transcript",
    text: "Exam results are uploaded to your Certiport account transcript after the exam.",
  },
];

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your Certiport account",
    text: "You need a Certiport account (username and password) to take any Certiport exam.",
  },
  {
    icon: ShoppingCart,
    title: "Pay the proctoring fee",
    text: "Add this product to your cart and complete payment. You also need a valid exam voucher.",
  },
  {
    icon: CalendarCheck,
    title: "Schedule your exam",
    text: "Our team will contact you to confirm an exam date and time.",
  },
  {
    icon: IdCard,
    title: "Take the exam",
    text: "Arrive with a photo ID bearing your signature, your Certiport login and your exam voucher.",
  },
];

const PROGRAMS = [
  "Microsoft Office Specialist (MOS)",
  "Microsoft Certified Fundamentals",
  "Microsoft Certified Educator",
  "IC3 Digital Literacy",
  "Information Technology Specialist",
  "Adobe Certified Professional",
  "Autodesk Certified User",
  "Apple",
  "Cisco",
  "Intuit QuickBooks Certified User",
  "Unity Certified User",
  "Critical Career Skills",
];

const FAQS = [
  {
    q: "Is the proctoring fee included in the exam voucher price?",
    a: "No. Certiport Authorized Testing Centers are independently operated and may charge a proctoring fee separately from the exam voucher. This fee covers administering your exam at our testing center.",
  },
  {
    q: "What do I need to bring on exam day?",
    a: "A government-issued photo ID with your signature, your Certiport username and password, and your exam voucher code. Candidates under 18 must bring a signed parental consent form.",
  },
  {
    q: "Can I keep my phone with me during the exam?",
    a: "No. Phones, recording devices and other communication devices are not allowed in the testing area.",
  },
  {
    q: "I am taking more than one exam. How many do I buy?",
    a: "The proctoring fee is charged per exam attempt. Set the quantity to the number of exams you plan to take.",
  },
];

const CertiportProctoring = () => {
  const { isAuthenticated, openAuth } = useAuth();
  const { refreshCart } = useCart();

  const [price, setPrice] = useState(DEFAULT_PRICE);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  // Show the price stored in the backend so the page always matches checkout.
  useEffect(() => {
    let cancelled = false;
    api
      .get(`/course/${COURSE_CODE}`)
      .then(({ data }) => {
        const backendPrice = data?.tabData?.[PACKAGE_TYPE]?.price;
        if (!cancelled && typeof backendPrice === "number") setPrice(backendPrice);
      })
      .catch(() => {
        // Keep the default price if the request fails.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 8000);
    return () => clearTimeout(timer);
  }, [message]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      setMessage({ kind: "warning", text: "Please log in to add this to your cart." });
      openAuth();
      return;
    }

    setAdding(true);
    setMessage(null);
    try {
      await api.post("/cart/add", {
        courseCode: COURSE_CODE,
        packageType: PACKAGE_TYPE,
        quantity,
      });
      setMessage({ kind: "success", text: "Added to cart." });
      refreshCart();
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        setMessage({ kind: "warning", text: "Please log in to add this to your cart." });
        openAuth();
      } else if (status === 409) {
        setMessage({ kind: "warning", text: "This is already in your cart." });
      } else {
        setMessage({ kind: "error", text: "Could not add to cart. Please try again." });
      }
    } finally {
      setAdding(false);
    }
  };

  const messageStyles: Record<Message["kind"], string> = {
    success: "bg-green-50 text-green-700 border-green-300",
    warning: "bg-yellow-50 text-yellow-800 border-yellow-300",
    error: "bg-red-50 text-red-700 border-red-300",
  };

  return (
    <div className="bg-white text-slate-800">
      {/* HERO */}
      <section className="bg-[#f3faf6] pt-28 pb-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_380px] gap-10 items-start">
          <div>
            <img src={LOGO} alt="Certiport, a Pearson VUE business" className="h-12 w-auto object-contain" />
            <h1 className="mt-6 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-[#17345b]">
              Certiport Proctoring Fee
            </h1>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl">
              Take your Certiport certification exam at our Certiport Authorized Testing
              Center. This fee covers a proctored exam session for one exam attempt.
            </p>

            <ul className="mt-6 space-y-2 text-slate-700">
              {[
                "Proctored by an authorized Certiport exam administrator",
                "Valid for MOS, IC3, Adobe, Autodesk, IT Specialist and more",
                "Exam voucher is purchased separately",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 mt-0.5 shrink-0 text-[#008641]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* PURCHASE CARD */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 lg:sticky lg:top-36">
            <p className="text-sm font-medium text-slate-500">Proctoring fee (per exam)</p>
            <p className="mt-1 text-4xl font-bold text-[#17345b]">
              ₹{price.toLocaleString("en-IN")}
            </p>

            <div className="mt-6 flex items-center justify-between">
              <span className="font-medium">Number of exams</span>
              <div className="flex items-center border border-slate-300 rounded-lg">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-semibold" aria-live="polite">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-2 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-slate-600">Total</span>
              <span className="text-xl font-bold">
                ₹{(price * quantity).toLocaleString("en-IN")}
              </span>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="mt-6 w-full flex items-center justify-center gap-2 rounded-lg bg-[#008641] py-3 font-semibold text-white hover:opacity-90 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="h-5 w-5" />
              {adding ? "Adding..." : "Add to Cart"}
            </button>

            {message && (
              <div className={`mt-4 rounded-lg border px-4 py-3 text-sm font-medium ${messageStyles[message.kind]}`}>
                {message.text}
                {message.kind === "success" && (
                  <Link to="/cart" className="ml-2 underline">
                    Go to cart
                  </Link>
                )}
              </div>
            )}

            <p className="mt-4 text-xs text-slate-500">
              Taxes, if applicable, are shown at checkout. The exam voucher is not included.
            </p>
          </div>
        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#17345b]">What the fee covers</h2>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {INCLUDED.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-slate-200 p-5">
              <Icon className="h-8 w-8 text-[#008641]" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-slate-50 py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#17345b]">How it works</h2>
          <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="rounded-xl bg-white border border-slate-200 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#008641] text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <Icon className="h-6 w-6 text-[#008641]" />
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-slate-600">
            Don't have a Certiport account yet?{" "}
            <a
              href="https://www.certiport.com/portal/Pages/Registration.aspx"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#008641] font-medium underline"
            >
              Create one on Certiport
            </a>
            .
          </p>
        </div>
      </section>

      {/* PROGRAMS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#17345b]">Exams you can take</h2>
        <p className="mt-3 text-slate-600">
          The proctoring fee applies to Certiport exams delivered at our testing center, including:
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {PROGRAMS.map((p) => (
            <span key={p} className="rounded-full border border-slate-300 px-4 py-2 text-sm">
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* EXAM DAY RULES */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-amber-900">Exam day checklist</h2>
          <ul className="mt-4 grid sm:grid-cols-2 gap-3 text-amber-900">
            {[
              "Photo ID with your signature",
              "Certiport username and password",
              "Your exam voucher code",
              "Parental consent form if you are under 18",
              "No phones or recording devices in the testing area",
              "You must accept the exam NDA before starting",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle className="h-5 w-5 mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#17345b]">Frequently asked questions</h2>
        <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="group py-4">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-medium">
                {q}
                <Plus className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-3 text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CertiportProctoring;

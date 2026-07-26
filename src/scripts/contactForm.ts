/**
 * ──────────────────────────────────────────────────────────────────────────
 *  فرم «ارتباط با ما» — اعتبارسنجی، وضعیت‌های ارسال و تحویل ناهم‌زمان
 *
 *  این اسکریپت یک لایهٔ بهبود تدریجی (progressive enhancement) است:
 *  فرم بدون جاوااسکریپت هم با ارسال استاندارد HTML به سرویس فرم کار می‌کند؛
 *  در حضور جاوااسکریپت، اعتبارسنجی فارسی، وضعیت «در حال ارسال»، پیام موفقیت
 *  و پیام خطا به‌صورت درون‌صفحه‌ای مدیریت می‌شود.
 * ──────────────────────────────────────────────────────────────────────────
 */

/** محدودیت‌های طول — هم‌راستا با ویژگی‌های بومی HTML در نشانه‌گذاری صفحه */
const LIMITS = {
  fullName: { min: 3, max: 80 },
  email: { max: 120 },
  phone: { minDigits: 7, maxDigits: 15 },
  message: { min: 10, max: 2000 },
} as const;

const MESSAGES = {
  required: "این فیلد الزامی است.",
  fullNameShort: `نام و نام خانوادگی باید حداقل ${LIMITS.fullName.min} نویسه باشد.`,
  fullNameLong: `نام و نام خانوادگی نباید بیش از ${LIMITS.fullName.max} نویسه باشد.`,
  emailInvalid: "نشانی ایمیل معتبر نیست. نمونهٔ درست: name@example.com",
  emailLong: `نشانی ایمیل نباید بیش از ${LIMITS.email.max} نویسه باشد.`,
  phoneChars: "شماره تماس فقط می‌تواند شامل رقم و نویسه‌های + - ( ) و فاصله باشد.",
  phoneShort: `شماره تماس باید حداقل ${LIMITS.phone.minDigits} رقم باشد.`,
  phoneLong: `شماره تماس نباید بیش از ${LIMITS.phone.maxDigits} رقم باشد.`,
  requestTypeEmpty: "لطفاً موضوع درخواست را انتخاب کنید.",
  messageShort: `متن پیام باید حداقل ${LIMITS.message.min} نویسه باشد.`,
  messageLong: `متن پیام نباید بیش از ${LIMITS.message.max} نویسه باشد.`,
  formInvalid: "لطفاً خطاهای مشخص‌شده در فرم را برطرف کنید.",
  submitting: "در حال ارسال درخواست…",
  success:
    "درخواست شما با موفقیت ارسال شد. پیام شما ثبت شد و بررسی خواهد شد.",
  failure: "ارسال درخواست انجام نشد. لطفاً دوباره تلاش کنید.",
  offline:
    "ارتباط با شبکه برقرار نیست. لطفاً اتصال اینترنت خود را بررسی کنید و دوباره تلاش کنید.",
  unconfigured:
    "سامانهٔ ارسال فرم هنوز پیکربندی نشده است. لطفاً از راه‌های ارتباطی دیگر در همین صفحه استفاده کنید.",
} as const;

/** تبدیل ارقام فارسی و عربی به ارقام لاتین تا ورودی کاربر یکدست شود */
function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persian = "۰۱۲۳۴۵۶۷۸۹".indexOf(digit);
    if (persian > -1) return String(persian);
    return String("٠١٢٣٤٥٦٧٨٩".indexOf(digit));
  });
}

/** الگوی سنجش ایمیل — سخت‌گیرانه‌تر از حالت بومی مرورگر، اما بدون افراط */
const EMAIL_RE = /^[^\s@,;:"'()[\]<>\\]+@[^\s@.,;:"'()[\]<>\\]+(\.[^\s@.,;:"'()[\]<>\\]{2,})+$/;

type Validator = (raw: string) => string | null;

const validators: Record<string, Validator> = {
  fullName(raw) {
    const value = raw.trim();
    if (!value) return MESSAGES.required;
    if (value.length < LIMITS.fullName.min) return MESSAGES.fullNameShort;
    if (value.length > LIMITS.fullName.max) return MESSAGES.fullNameLong;
    return null;
  },
  email(raw) {
    const value = raw.trim();
    if (!value) return MESSAGES.required;
    if (value.length > LIMITS.email.max) return MESSAGES.emailLong;
    if (!EMAIL_RE.test(value)) return MESSAGES.emailInvalid;
    return null;
  },
  phone(raw) {
    const value = toLatinDigits(raw.trim());
    if (!value) return MESSAGES.required;
    if (!/^[+\d\s()–—-]+$/.test(value)) return MESSAGES.phoneChars;
    const digits = value.replace(/\D/g, "");
    if (digits.length < LIMITS.phone.minDigits) return MESSAGES.phoneShort;
    if (digits.length > LIMITS.phone.maxDigits) return MESSAGES.phoneLong;
    return null;
  },
  requestType(raw) {
    if (!raw.trim()) return MESSAGES.requestTypeEmpty;
    return null;
  },
  message(raw) {
    const value = raw.trim();
    if (!value) return MESSAGES.required;
    if (value.length < LIMITS.message.min) return MESSAGES.messageShort;
    if (value.length > LIMITS.message.max) return MESSAGES.messageLong;
    return null;
  },
};

type StatusTone = "info" | "success" | "error";

export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
  if (!form) return;

  const status = form.querySelector<HTMLElement>("[data-form-status]");
  const submitBtn = form.querySelector<HTMLButtonElement>("[data-form-submit]");
  const submitLabel = form.querySelector<HTMLElement>("[data-form-submit-label]");
  const honeypot = form.querySelector<HTMLInputElement>("[data-form-honeypot]");
  const isConfigured = form.dataset.formConfigured === "true";
  const defaultLabel = submitLabel?.textContent ?? "ارسال درخواست";

  /** فیلدهای دارای اعتبارسنجی — بر پایهٔ نامِ ورودی */
  const fields = Array.from(
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      "[data-validate]",
    ),
  );

  // اعتبارسنجی بومی مرورگر تنها برای حالتِ بدون جاوااسکریپت لازم است؛
  // با فعال‌بودن اسکریپت، پیام‌های فارسی درون‌صفحه‌ای جای آن را می‌گیرند.
  form.setAttribute("novalidate", "");

  let submitting = false;

  const setStatus = (text: string, tone: StatusTone, focus = false) => {
    if (!status) return;
    status.textContent = text;
    status.dataset.tone = tone;
    status.hidden = !text;
    if (focus && text) status.focus();
  };

  const clearStatus = () => {
    if (!status) return;
    status.textContent = "";
    status.hidden = true;
    delete status.dataset.tone;
  };

  const errorEl = (field: Element) =>
    form.querySelector<HTMLElement>(
      `[data-error-for="${(field as HTMLInputElement).name}"]`,
    );

  const showFieldError = (
    field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
    message: string | null,
  ) => {
    const box = errorEl(field);
    if (message) {
      field.setAttribute("aria-invalid", "true");
      if (box) {
        box.textContent = message;
        box.hidden = false;
      }
    } else {
      field.removeAttribute("aria-invalid");
      if (box) {
        box.textContent = "";
        box.hidden = true;
      }
    }
  };

  const validateField = (
    field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  ): string | null => {
    const validate = validators[field.name];
    if (!validate) return null;
    const message = validate(field.value);
    showFieldError(field, message);
    return message;
  };

  // اعتبارسنجی هنگام ترک فیلد + پاک‌سازی خطا به‌محض اصلاح مقدار
  fields.forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    const liveEvent = field instanceof HTMLSelectElement ? "change" : "input";
    field.addEventListener(liveEvent, () => {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });

  const setSubmitting = (on: boolean) => {
    submitting = on;
    if (submitBtn) {
      submitBtn.disabled = on;
      submitBtn.setAttribute("aria-disabled", String(on));
    }
    if (submitLabel) {
      submitLabel.textContent = on ? "در حال ارسال..." : defaultLabel;
    }
    form.toggleAttribute("data-submitting", on);
    form.setAttribute("aria-busy", String(on));
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;

    // تلهٔ ربات — کاربر واقعی هرگز این فیلد پنهان را پر نمی‌کند
    if (honeypot?.value) return;

    const firstInvalid = fields.reduce<HTMLElement | null>((acc, field) => {
      const message = validateField(field);
      return acc ?? (message ? field : null);
    }, null);

    if (firstInvalid) {
      setStatus(MESSAGES.formInvalid, "error");
      firstInvalid.focus();
      return;
    }

    if (!isConfigured) {
      setStatus(MESSAGES.unconfigured, "error", true);
      return;
    }

    setSubmitting(true);
    setStatus(MESSAGES.submitting, "info");

    // مقادیر متنی پیش از ارسال پیراسته می‌شوند تا فاصله‌های اضافی حذف شود
    const payload: Record<string, string> = {};
    new FormData(form).forEach((value, key) => {
      if (typeof value === "string") payload[key] = value.trim();
    });
    payload.phone = toLatinDigits(payload.phone ?? "");

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      let accepted = response.ok;
      try {
        const data: unknown = await response.json();
        if (data && typeof data === "object" && "success" in data) {
          accepted = accepted && (data as { success?: unknown }).success !== false;
        }
      } catch {
        // برخی سرویس‌ها پاسخ بدون بدنهٔ JSON برمی‌گردانند؛ وضعیت HTTP معیار است.
      }

      if (!accepted) {
        // فقط اطلاعات بی‌خطر ثبت می‌شود (بدون بدنهٔ پاسخ سرویس)
        console.warn(`[contact-form] submission rejected — HTTP ${response.status}`);
        setStatus(MESSAGES.failure, "error", true);
        return;
      }

      form.reset();
      fields.forEach((field) => showFieldError(field, null));
      setStatus(MESSAGES.success, "success", true);
    } catch {
      const offline = typeof navigator !== "undefined" && navigator.onLine === false;
      setStatus(offline ? MESSAGES.offline : MESSAGES.failure, "error", true);
    } finally {
      setSubmitting(false);
    }
  });

  form.addEventListener("reset", () => {
    fields.forEach((field) => showFieldError(field, null));
    clearStatus();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initContactForm);
} else {
  initContactForm();
}

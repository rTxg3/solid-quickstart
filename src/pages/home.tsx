import { createSignal, Show, For } from "solid-js";

type EmailTemplate = {
  id: string;
  name: string;
  subject: string;
  fields: { label: string; placeholder: string; key: string }[];
  generateBody: (data: Record<string, string>) => string;
};

const templates: EmailTemplate[] = [
  {
    id: "delivery-request",
    name: "Delivery Request",
    subject: "Delivery Request",
    fields: [
      { label: "Recipient Name (optional)", placeholder: "John Smith", key: "recipientName" },
      { label: "Delivery Date", placeholder: "Select date", key: "deliveryDate" },
      { label: "PO Number", placeholder: "PO-12345", key: "poNumber" },
      { label: "ML Number (optional)", placeholder: "ML-67890", key: "mlNumber" },
      { label: "Tracking Number (optional)", placeholder: "1Z999AA10123456784", key: "trackingNumber" }
    ],
    generateBody: (data) => {
      const greeting = data.recipientName ? `Hello ${data.recipientName},` : "Hello,";
      
      // Format date with day of week
      let formattedDate = data.deliveryDate;
      if (data.deliveryDate) {
        const date = new Date(data.deliveryDate + "T00:00:00");
        const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const dayName = dayNames[date.getDay()];
        formattedDate = `${data.deliveryDate} ${dayName}`;
      }
      
      // Build reference list with prefixes
      const references = [];
      if (data.poNumber) references.push(`PO: ${data.poNumber}`);
      if (data.mlNumber) references.push(`ML: ${data.mlNumber}`);
      if (data.trackingNumber) references.push(`Tracking: ${data.trackingNumber}`);
      const refText = references.join(", ");
      
      return `${greeting}\n\nRequesting delivery for ${formattedDate} morning. ${refText}\n\nThank you,`;
    }
  },
  {
    id: "pickup-request",
    name: "Request Pickup",
    subject: "Pickup Request",
    fields: [
      { label: "Recipient Name (optional)", placeholder: "John Smith", key: "recipientName" },
      { label: "Pickup Date", placeholder: "Select date", key: "pickupDate" },
      { label: "PO Number (optional)", placeholder: "PO-12345", key: "poNumber" },
      { label: "ML Number (optional)", placeholder: "ML-67890", key: "mlNumber" },
      { label: "Tracking Number (optional)", placeholder: "1Z999AA10123456784", key: "trackingNumber" }
    ],
    generateBody: (data) => {
      const greeting = data.recipientName ? `Hello ${data.recipientName},` : "Hello,";
      
      // Format date with day of week
      let formattedDate = data.pickupDate;
      if (data.pickupDate) {
        const date = new Date(data.pickupDate + "T00:00:00");
        const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const dayName = dayNames[date.getDay()];
        formattedDate = `${data.pickupDate} ${dayName}`;
      }
      
      // Build reference list with prefixes
      const references = [];
      if (data.poNumber) references.push(`PO: ${data.poNumber}`);
      if (data.mlNumber) references.push(`ML: ${data.mlNumber}`);
      if (data.trackingNumber) references.push(`Tracking: ${data.trackingNumber}`);
      const refText = references.length > 0 ? ` ${references.join(", ")}` : "";
      
      return `${greeting}\n\nRequesting pick up for ${formattedDate} between 1300-1600.${refText}\n\nThank you,`;
    }
  }
];

export default function Home() {
  const [selectedTemplate, setSelectedTemplate] = createSignal<EmailTemplate | null>(null);
  const [formData, setFormData] = createSignal<Record<string, string>>({});
  const [generatedEmail, setGeneratedEmail] = createSignal("");
  const [copySuccess, setCopySuccess] = createSignal(false);

  const handleTemplateSelect = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setFormData({});
    setGeneratedEmail("");
    setCopySuccess(false);
  };

  const handleInputChange = (key: string, value: string) => {
    setFormData({ ...formData(), [key]: value });
  };

  const generateEmail = () => {
    const template = selectedTemplate();
    if (!template) return;

    const data = formData();
    const body = template.generateBody(data);
    setGeneratedEmail(body);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedEmail());
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const resetForm = () => {
    setSelectedTemplate(null);
    setFormData({});
    setGeneratedEmail("");
    setCopySuccess(false);
  };

  return (
    <section class="bg-slate-200 text-slate-700 p-8 rounded-md w-full max-w-4xl">
      <h2 class="text-2xl font-semibold mb-4">Email Template Generator</h2>
      <p class="mb-6 text-slate-600">Select a template to generate professional logistics emails quickly</p>

      <Show when={!selectedTemplate()}>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <For each={templates}>
            {(template) => (
              <button
                type="button"
                class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow text-left border-2 border-slate-300 hover:border-slate-500"
                onClick={() => handleTemplateSelect(template)}
              >
                <h3 class="text-xl font-semibold mb-2">{template.name}</h3>
                <p class="text-sm text-slate-500">Click to use this template</p>
              </button>
            )}
          </For>
        </div>
      </Show>

      <Show when={selectedTemplate()}>
        <div class="bg-white p-6 rounded-lg shadow-md">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-semibold">{selectedTemplate()?.name}</h3>
            <button
              type="button"
              class="px-4 py-2 bg-slate-300 hover:bg-slate-400 rounded-md text-sm"
              onClick={resetForm}
            >
              Back to Templates
            </button>
          </div>

          <div class="space-y-4 mb-6">
            <For each={selectedTemplate()?.fields || []}>
              {(field) => (
                <div>
                  <label class="block text-sm font-medium mb-1">{field.label}</label>
                  <input
                    type={field.key.includes("Date") ? "date" : "text"}
                    class="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder={field.placeholder}
                    value={formData()[field.key] || ""}
                    onInput={(e) => handleInputChange(field.key, e.currentTarget.value)}
                  />
                </div>
              )}
            </For>
          </div>

          <button
            type="button"
            class="w-full px-4 py-3 bg-slate-700 hover:bg-slate-800 text-white rounded-md font-medium mb-4"
            onClick={generateEmail}
          >
            Generate Email
          </button>

          <Show when={generatedEmail()}>
            <div class="border border-slate-300 rounded-md p-4 bg-slate-50">
              <div class="flex justify-between items-center mb-2">
                <h4 class="font-semibold">Generated Email:</h4>
                <button
                  type="button"
                  class="px-3 py-1 bg-slate-600 hover:bg-slate-700 text-white text-sm rounded-md"
                  onClick={copyToClipboard}
                >
                  {copySuccess() ? "Copied!" : "Copy"}
                </button>
              </div>
              <div class="mb-2 pb-2 border-b border-slate-300">
                <span class="font-medium text-sm">Subject: </span>
                <span class="text-sm">{selectedTemplate()?.subject}</span>
              </div>
              <pre class="whitespace-pre-wrap text-sm font-mono">{generatedEmail()}</pre>
            </div>
          </Show>
        </div>
      </Show>
    </section>
  );
}

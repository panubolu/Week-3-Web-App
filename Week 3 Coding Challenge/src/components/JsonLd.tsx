import { toScriptJson } from "@/app/structured-data";

/**
 * Schema.org data for search engines and AI tools. Browsers don't run it or
 * show it. React would escape the quotes and break the JSON, so it is written
 * as raw text, with toScriptJson keeping it inside the tag. Only pass our own
 * approved content here, never anything a member typed.
 */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toScriptJson(data) }} />
  );
}

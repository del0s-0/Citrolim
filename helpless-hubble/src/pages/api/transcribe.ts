import type { APIRoute } from "astro";

export const POST: APIRoute = async ({ request }) => {
  try {
    const apiKey = import.meta.env.OPENAI_API_KEY;
    const model = import.meta.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe";

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Falta configurar OPENAI_API_KEY para transcribir audio." }),
        { status: 500 },
      );
    }

    const formData = await request.formData();
    const audio = formData.get("audio");

    if (!(audio instanceof File) || audio.size === 0) {
      return new Response(
        JSON.stringify({ error: "No se recibió audio para transcribir." }),
        { status: 400 },
      );
    }

    const openaiForm = new FormData();
    openaiForm.append("file", audio, audio.name || "audio.webm");
    openaiForm.append("model", model);
    openaiForm.append("language", "es");

    const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: openaiForm,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: data?.error?.message || "No se pudo transcribir el audio." }),
        { status: response.status },
      );
    }

    return new Response(
      JSON.stringify({ text: data.text || "" }),
      { status: 200 },
    );
  } catch (error) {
    console.error(error);

    return new Response(
      JSON.stringify({ error: "Error interno al transcribir audio." }),
      { status: 500 },
    );
  }
};

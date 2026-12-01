const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const callGemini = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server');
    err.statusCode = 503;
    throw err;
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    const isTimeout = error.name === 'TimeoutError' || error.name === 'AbortError';
    const err = new Error(
      isTimeout ? 'Gemini API request timed out' : 'Failed to reach Gemini API'
    );
    err.statusCode = isTimeout ? 504 : 502;
    throw err;
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const apiMessage = errorBody?.error?.message || `Gemini API error (${response.status})`;
    const err = new Error(apiMessage);
    err.statusCode = response.status === 429 ? 429 : 502;
    throw err;
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  if (!text) {
    const err = new Error('Gemini returned an empty response');
    err.statusCode = 502;
    throw err;
  }

  return text;
};

const handleGeminiRequest = async (res, next, prompt) => {
  try {
    const result = await callGemini(prompt);
    res.status(200).json({
      success: true,
      message: 'AI response generated successfully',
      data: { result },
    });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

// @desc    Explain code or Markdown note
// @route   POST /api/gemini/explain
// @access  Private
export const explainContent = async (req, res, next) => {
  const { content, type = 'code' } = req.body;

  if (!content?.trim()) {
    res.status(400);
    return next(new Error('Content is required to generate an explanation'));
  }

  const prompt =
    type === 'note'
      ? `Explain the following Markdown note in clear, simple language.\n\nInclude:\n1. Summary\n2. Key Concepts\n3. Actionable Takeaways\n\nNote Content:\n${content.trim()}`
      : `Explain the following source code in simple language.\n\nBreak down:\n1. Purpose\n2. Logic\n3. Important functions/components\n4. Execution flow\n\nCode:\n${content.trim()}`;

  return handleGeminiRequest(res, next, prompt);
};

// @desc    Suggest improvements for a Markdown note
// @route   POST /api/gemini/improve
// @access  Private
export const improveNote = async (req, res, next) => {
  const { content, title } = req.body;

  if (!content?.trim()) {
    res.status(400);
    return next(new Error('Note content is required for improvement suggestions'));
  }

  const prompt = `Review the following project documentation note and suggest improvements in clarity, structure, completeness, and formatting.\n\n${
    title?.trim() ? `Title: ${title.trim()}\n\n` : ''
  }Note Content:\n${content.trim()}\n\nProvide:\n1. Specific suggestions for improvement\n2. An improved Markdown version`;

  return handleGeminiRequest(res, next, prompt);
};

// @desc    Generate technical documentation from source code
// @route   POST /api/gemini/docs
// @access  Private
export const generateDocs = async (req, res, next) => {
  const { code, language = '' } = req.body;

  if (!code?.trim()) {
    res.status(400);
    return next(new Error('Source code is required to generate documentation'));
  }

  const prompt = `Generate clear technical Markdown documentation for the following ${
    language ? `${language} ` : ''
  }source code.\n\nInclude:\n1. Overview\n2. Functions / Classes\n3. Parameters & Types\n4. Return Values\n5. Usage Examples\n\nSource Code:\n${code.trim()}`;

  return handleGeminiRequest(res, next, prompt);
};

// @desc    Generate a structured README.md
// @route   POST /api/gemini/readme
// @access  Private
export const generateReadme = async (req, res, next) => {
  const { projectName, description = '', features = '', techStack = '' } = req.body;

  if (!projectName?.trim()) {
    res.status(400);
    return next(new Error('Project name is required to generate a README'));
  }

  const prompt = `Create a professional README.md in Markdown using the following project information:\n\nProject Name: ${projectName.trim()}\nDescription: ${description.trim() || 'N/A'}\nFeatures: ${features.trim() || 'N/A'}\nTechnologies: ${techStack.trim() || 'N/A'}\n\nInclude:\n- Project title & overview\n- Key features\n- Tech stack\n- Installation & setup instructions\n- Usage guide\n- Project structure`;

  return handleGeminiRequest(res, next, prompt);
};

function clean(s = '') {
  return String(s).trim();
}

function containsAny(text, keywords) {
  return keywords.some(k => text.includes(k));
}

function routeIntent(message, fileName = '') {
  const t = `${message} ${fileName}`.toLowerCase();

  if (containsAny(t, ['transcript', 'statement of results', 'semester results', 'cgpa', 'gpa', 'grade', 'course list', 'credits earned'])) {
    return 'transcript';
  }
  if (containsAny(t, ['appeal', 'dismissal', 'add-drop', 'add/drop', 'withdrawal', 'deferment', 'form', 'application', 'rof-', 'industrial training form'])) {
    return 'form';
  }
  if (containsAny(t, ['probation', 'academic standing', 'good standing', 'dismissed'])) {
    return 'standing';
  }
  if (containsAny(t, ['graduate', 'graduation', 'eligible', 'credit hour', 'credit hours', 'compulsory subject', 'remaining credits'])) {
    return 'graduation';
  }
  if (containsAny(t, ['entry requirement', 'admission', 'intake', 'programme', 'programmes offered', 'duration', 'pathway'])) {
    return 'programme';
  }
  return 'general';
}

function generalReply(message, fileName) {
  let out = `Issue Summary:\n- NAVIGATOR received a general academic enquiry.`;
  out += `\n\nExplanation:\n- This smarter demo can now route questions into programme guidance, academic standing, graduation checks, transcript mode, or form mode.`;
  out += `\n\nRecommended Action / Answer:\n1. Ask about programme structure, credit hours, or entry requirements.\n2. Ask about probation, dismissal, or appeal procedures.\n3. Upload a transcript or form to test file routing.`;
  if (fileName) out += `\n\nFile Detected:\n- ${fileName}`;
  if (message) out += `\n\nMessage Received:\n- ${message}`;
  out += `\n\nImportant Notes:\n- This is still a smarter demo. It is not yet connected to the live FEST handbook knowledge base.`;
  return out;
}

function transcriptReply(message, fileName) {
  return `Transcript Extract:\n• File: ${fileName || 'No file name detected'}\n• Mode: Transcript / Results Slip\n• Status: Transcript mode triggered successfully\n\nAcademic Standing:\n• Rule basis: In the live version, NAVIGATOR will use FEST handbook CGPA rules.\n• Student standing: Not computed in this demo unless a real transcript parser is connected.\n\nGraduation Eligibility:\n\nHandbook Requirement:\nTotal credit hours, compulsory components, and minimum CGPA must be checked in the live FEST knowledge layer.\n\nTranscript Evidence:\n${message ? message : 'Transcript uploaded or transcript-related query detected.'}\n\nEvaluation:\n• Credit requirement status: Demo only\n• CGPA requirement status: Demo only\n• Mandatory component status: Demo only\n\nVerdict:\nCannot confirm fully\n\nRemaining Requirement:\n• In the live version, NAVIGATOR will compare completed credits and compulsory subjects against the programme structure.\n\nImportant Notes:\n- Transcript mode is working. The next upgrade is real transcript extraction and handbook-based evaluation.`;
}

function formReply(message, fileName) {
  return `Form Identified:\n${fileName || 'Academic form / appeal document detected'}\n\nPurpose:\n- NAVIGATOR classified this as a form or application-related case, not a graduation check.\n\nFields to Complete (Checklist):\n- Student particulars\n- Programme / semester details\n- Reason or justification\n- Signature and date\n- Any approval fields shown on the form\n\nAttachments Required:\n- Supporting evidence stated in the form\n- Any results slip, medical document, or appeal explanation if relevant\n\nSubmission Steps:\n1. Read the form title and confirm the exact process.\n2. Complete every required field clearly.\n3. Attach supporting documents.\n4. Submit to the faculty / registry point stated on the form.\n\nDeadline / Time Limit:\n- Check the form itself or the handbook rule for the relevant process.\n\nNotes / Common Mistakes:\n- Do not leave signature sections blank.\n- Do not upload a form and expect transcript mode. This smarter demo now routes forms correctly.\n\nMessage Received:\n- ${message || 'No extra message provided.'}`;
}

function standingReply(message) {
  return `Issue Summary:\n- This is an academic standing / probation / dismissal query.\n\nExplanation:\n- In the live NAVIGATOR version, academic standing will be determined from the FEST handbook using GPA/CGPA thresholds and progression rules.\n\nRecommended Action / Answer:\n1. Provide your current CGPA or upload a transcript.\n2. Ask specifically whether you want probation, dismissal, or appeal guidance.\n3. If this concerns an appeal form, upload the form and NAVIGATOR will switch to form mode.\n\nImportant Notes:\n- This smarter demo can recognise standing-related questions, but it does not yet compute the official result from handbook data.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

function graduationReply(message) {
  return `Issue Summary:\n- This is a graduation eligibility / credit requirement query.\n\nExplanation:\n- NAVIGATOR recognises this as a graduation-related question and will eventually compare total credit hours, compulsory components, and CGPA against FEST programme rules.\n\nRecommended Action / Answer:\n1. Provide programme name and intake year.\n2. Upload a transcript or paste completed subjects with credits and grades.\n3. Ask for a graduation checklist if you want a structured response.\n\nImportant Notes:\n- This demo recognises graduation intent correctly, but the live handbook-based comparison is the next upgrade.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

function programmeReply(message) {
  return `Issue Summary:\n- This is a programme information / entry requirement / duration query.\n\nExplanation:\n- NAVIGATOR can now distinguish programme-related questions from transcript or form cases.\n\nRecommended Action / Answer:\n1. Ask for programme structure, credit hours, intake, or entry requirements.\n2. State the exact programme name for a more targeted answer.\n3. In the live version, NAVIGATOR will retrieve the relevant FEST handbook section.\n\nImportant Notes:\n- This is still a smarter demo layer and not yet the final handbook-connected brain.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ reply: 'NAVIGATOR V4 backend is live. Send a POST request to /api/chat.' });
  }

  const contentType = req.headers['content-type'] || '';
  let message = '';
  let fileName = '';

  try {
    if (contentType.includes('application/json')) {
      const body = req.body || {};
      message = clean(body.message || '');
      fileName = clean(body.fileName || '');
    } else if (req.body && typeof req.body === 'object') {
      message = clean(req.body.message || '');
      fileName = clean(req.body.fileName || '');
    }
  } catch {}

  const intent = routeIntent(message, fileName);
  let reply;

  switch (intent) {
    case 'transcript':
      reply = transcriptReply(message, fileName);
      break;
    case 'form':
      reply = formReply(message, fileName);
      break;
    case 'standing':
      reply = standingReply(message);
      break;
    case 'graduation':
      reply = graduationReply(message);
      break;
    case 'programme':
      reply = programmeReply(message);
      break;
    default:
      reply = generalReply(message, fileName);
  }

  return res.status(200).json({ reply, mode: intent });
}

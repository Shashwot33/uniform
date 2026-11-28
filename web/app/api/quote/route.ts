const allowedSets = new Set(['School set', 'College set', 'Hospital set']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ message: 'Request body must be valid JSON.' }, { status: 400 });
    }
    throw error;
  }

  if (!isRecord(input)) {
    return Response.json({ message: 'Request body must be a JSON object.' }, { status: 400 });
  }

  const schoolName = text(input.schoolName);
  const contactPerson = text(input.contactPerson);
  const phone = text(input.phone);
  const message = text(input.message);
  let numberOfStudents = 0;
  let selectedSets: string[] = [];
  const errors: Record<string, string> = {};

  if (!schoolName) errors.schoolName = 'Enter your school, college or hospital name.';
  if (!contactPerson) errors.contactPerson = 'Enter a contact person.';
  if (phone.length < 7 || phone.length > 40) errors.phone = 'Enter a phone number between 7 and 40 characters.';
  const submittedSets = input.sets;
  if (
    Array.isArray(submittedSets) &&
    submittedSets.length > 0 &&
    submittedSets.every((set): set is string => typeof set === 'string' && allowedSets.has(set))
  ) {
    selectedSets = submittedSets;
  } else {
    errors.sets = 'Select at least one set.';
  }
  const submittedCount = input.numberOfStudents;
  if (typeof submittedCount === 'number' && Number.isInteger(submittedCount) && submittedCount >= 1) {
    numberOfStudents = submittedCount;
  } else {
    errors.numberOfStudents = 'Enter a whole number of at least 1.';
  }
  if (typeof input.message !== 'string' || message.length > 4000) {
    errors.message = 'Keep the message under 4,000 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return Response.json(
      { message: 'Please correct the highlighted fields.', errors },
      { status: 422 },
    );
  }

  const quote = {
    schoolName,
    contactPerson,
    phone,
    sets: selectedSets,
    numberOfStudents,
    message,
  };
  console.info('Quote request received', quote);

  // TODO: Connect email delivery after a production mail provider is configured.
  return Response.json({ ok: true, phone: quote.phone });
}

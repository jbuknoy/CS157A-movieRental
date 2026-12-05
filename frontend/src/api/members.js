import { validateMember } from "../utils/validateMember.js";

// Placeholder member storage. It lives in memory, so a page refresh resets it.
// The real backend stores members in the Members table, with the password
// stored only as a hash, and records which staff member created the account.
let nextMemberId = 2;
const members = [
  { memberId: 1, firstName: "Jordan", lastName: "Lee", email: "jordan.lee@example.com" },
];

// Creates a member account (Staff only) and returns the new member.
//
// Right now this is a placeholder that fakes the result. The password is
// checked but never kept. When the backend is ready, replace the body with a
// real request, for example:
//
//   const response = await fetch("/api/members", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(newMember),
//   });
//   if (!response.ok) throw new Error("Could not create the member");
//   return response.json();
export async function createMember(newMember) {
  const { errors, value } = validateMember(newMember);
  if (!value) {
    throw new Error(Object.values(errors)[0]);
  }

  const taken = members.some(
    (m) => m.email.toLowerCase() === value.email.toLowerCase()
  );
  if (taken) {
    throw new Error("A member with that email already exists.");
  }

  const member = {
    memberId: nextMemberId++,
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
    joinDate: new Date().toISOString(),
  };
  members.push(member);
  return { ...member };
}

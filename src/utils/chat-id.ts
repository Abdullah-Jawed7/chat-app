export function generateChatId(user1Id: number, user2Id: number): string {
  return [user1Id, user2Id].sort((a, b) => a - b).join("-");
}

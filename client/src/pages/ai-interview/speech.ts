// Read the complete result list on each event: resultIndex is not an append offset.
export function recognitionText(results: ArrayLike<any>) {
  const final: string[] = [], interim: string[] = [];
  for (let i = 0; i < results.length; i++) {
    (results[i].isFinal ? final : interim).push(results[i][0].transcript.trim());
  }
  return { final: final.filter(Boolean).join(' '), interim: interim.filter(Boolean).join(' ') };
}
export const speechConstructor = () => (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

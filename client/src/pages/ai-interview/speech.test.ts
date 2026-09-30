import { test, expect } from 'vitest';
import { recognitionText } from './speech';
const result = (text: string, isFinal: boolean) => Object.assign([{ transcript: text }], { isFinal });
test('interim replacement and repeated result events never duplicate final phrases', () => {
  const first = [result('one', true), result('tw', false)];
  expect(recognitionText(first)).toEqual({ final: 'one', interim: 'tw' });
  expect(recognitionText(first)).toEqual({ final: 'one', interim: 'tw' });
  expect(recognitionText([result('one', true), result('two', true)])).toEqual({ final: 'one two', interim: '' });
  expect(recognitionText([])).toEqual({ final: '', interim: '' });
});

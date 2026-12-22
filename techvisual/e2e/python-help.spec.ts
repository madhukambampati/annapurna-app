import { expect, test } from '@playwright/test';
import { pythonBasics } from '../src/platform/tutor/pythonBasics';
import { expectNoHorizontalOverflow } from './helpers';

const questions = [
  ['elif', 'what is elif', 'elif ante enti', 'elif'],
  ['list', 'what is a list', 'list ante enti', 'list-copy'],
  ['dictionary', 'what is a dictionary', 'dictionary ante enti', 'start-5'],
  ['string', 'what is a string', 'string ante enti', 'string-slices'],
  ['errors', 'How do I read an error message?', 'error vasthe em cheyali', 'error-messages'],
  ['condition', 'What is if/else?', 'if/else ante enti', 'start-2'],
  ['print', 'What is print?', 'print ante enti', 'first-greeting'],
  ['input', 'What is input?', 'input ante enti', 'first-input'],
  ['comments', 'What are comments?', 'comments ante enti', 'first-comments'],
  ['tuple', 'What is a tuple?', 'tuple ante enti', 'tuple-unpacking'],
  ['set', 'What is a set?', 'set ante enti', 'sets'],
  ['conversion', 'What is type conversion?', 'type conversion ante enti', 'type-conversion'],
  ['indentation', 'What is indentation?', 'indentation ante enti', 'start-2'],
  ['break', 'What is break?', 'break ante enti', 'loop-control'],
  ['continue', 'What is continue?', 'continue ante enti', 'loop-control'],
  ['loop-control', 'What is break/continue?', 'break/continue ante enti', 'loop-control'],
  ['loop', 'What is a loop?', 'loop ante enti', 'start-3'],
  ['function', 'What is a function?', 'function ante enti', 'start-4'],
  ['variable', 'What is a variable?', 'variable ante enti', 'start-1'],
] as const;

for (const lang of ['en', 'te-Latn'] as const) {
  test('Python Help gives a direct answer and matching exercise in ' + lang, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/help');
    await page.getByLabel('Answer language').selectOption(lang);
    const latest = page.getByRole('log').locator('section').last();
    for (const [id, english, tenglish, unit] of questions) {
      const question = lang === 'en' ? english : tenglish;
      await page.getByLabel('Your question').fill(question);
      await page.getByRole('button', { name: 'Ask', exact: true }).click();
      await expect(latest.locator('h3')).toHaveText(question);
      const answer = latest.locator('.tutor__answer');
      const note = pythonBasics.find(n => n.id === id);
      if (note) await expect(answer).toHaveText(note.answers[lang]);
      else await expect(answer).toContainText(new RegExp(id, 'i'));
      await expect(latest.getByTestId('closest-matches')).toHaveCount(0);
      await expect(latest.locator('a').first()).toHaveAttribute('href', '/programming/python?unit=' + unit);
      if (id === 'list') {
        await expect(latest).not.toContainText(/graphs?|adjacency/i);
        await expect(latest.locator('a[href*="graph"]')).toHaveCount(0);
      }
    }
    await expectNoHorizontalOverflow(page);
    await page.getByLabel('Your question').fill('What is a Python moonbeam compiler?');
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    await expect(latest.getByTestId('closest-matches')).toBeVisible();
    await expect(latest).not.toContainText('From TechVisual study notes');
    await expect(latest.locator('a[href*="unit="]')).toHaveCount(0);
  });
}

for (const [lang, prompts] of [
  ['en', ['my code shows an error what do I do', 'why won’t my code run?', 'how to add an item to a list',
    'difference between list and tuple', 'what is a class?', 'what is a string in java']],
  ['te-Latn', ['naa code lo error vasthundi', 'code run avvatledu', 'item ni list ki append ela cheyyali?',
    'tuple ki list ki teda enti', 'class ante enti', 'Java lo string ante enti?']],
  ['te', ['నా కోడ్‌లో ఎర్రర్ వస్తుంది ఏం చేయాలి?', 'కోడ్ రన్ అవ్వట్లేదు', 'లిస్టుకి ఒకటి యాడ్ ఎలా చేయాలి?',
    'టపుల్, లిస్ట్ మధ్య తేడా ఏంటి?', 'క్లాస్ అంటే ఏమిటి?', 'జావాలో స్ట్రింగ్ అంటే ఏమిటి?']],
  ['hi', ['मेरे कोड में एरर आ रहा है क्या करूँ?', 'कोड चल नहीं रहा है', 'लिस्ट में एक चीज़ कैसे जोड़ें?',
    'लिस्ट और टपल में क्या फर्क है?', 'क्लास क्या होती है?', 'जावा में स्ट्रिंग क्या है?']],
] as const) {
  test('beginner Help answers everyday coding questions without unrelated results · ' + lang, async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/help');
    await page.getByLabel('Answer language').selectOption(lang);
    const latest = page.getByRole('log').locator('section').last();
    const ask = async (question: string) => {
      await page.getByLabel('Your question').fill(question);
      await page.getByRole('button', { name: 'Ask', exact: true }).click();
      await expect(latest.locator('h3')).toHaveText(question);
      await expect(latest.locator('a')).toHaveCount(1);
      await expect(latest.locator('a')).not.toHaveAttribute('href', /quantum|graph|git|iac|infrastructure/);
      await expectNoHorizontalOverflow(page);
    };
    const ids = ['errors', 'errors', 'list', 'list-tuple', 'class', 'java-string'];
    for (const [index, question] of prompts.entries()) {
      await ask(question);
      const answer = latest.locator('.tutor__answer');
      await expect(latest.getByTestId('closest-matches')).toHaveCount(0);
      const note = pythonBasics.find(n => n.id === ids[index]);
      if (note) {
        await expect(answer).toHaveText(note.answers[lang]);
        await expect(latest.locator('a')).toHaveAttribute('href', '/programming/python?unit=' + note.unit);
      } else {
        await expect(answer).toContainText('.equals(label)');
        await expect(latest.locator('a')).toHaveAttribute('href', '/programming/java?unit=string-equality');
      }
    }
    const followUps = {
      en: ['my program is not working', 'remove an item from a list', 'list vs dictionary', 'what is SyntaxError', 'what is NameError'],
      'te-Latn': ['naa code pani cheyatledu', 'list lo item ela remove cheyali', 'dictionary ki list ki teda enti?', 'SyntaxError ante enti', 'NameError vasthe em cheyali'],
      te: ['నా కోడ్ పని చేయట్లేదు', 'లిస్ట్ నుంచి ఒక ఐటమ్ ఎలా తీసేయాలి?', 'లిస్ట్‌కి డిక్షనరీకి తేడా ఏంటి?', 'సింటాక్స్ ఎర్రర్ అంటే ఏంటి?', 'నేమ్ ఎర్రర్ అంటే ఏంటి?'],
      hi: ['मेरा कोड काम नहीं कर रहा', 'लिस्ट से कोई चीज़ कैसे हटाएँ?', 'लिस्ट और डिक्शनरी में क्या फर्क है?', 'सिंटैक्स एरर क्या है?', 'नेम एरर क्या है?'],
    };
    const expected = ['errors', 'list-remove', 'list-dictionary', 'syntax-error', 'name-error', 'dictionary', 'list'];
    for (const [index, question] of [...followUps[lang], 'dictonary', 'pyhton list'].entries()) {
      await ask(question);
      const note = pythonBasics.find(n => n.id === expected[index])!;
      await expect(latest.getByTestId('closest-matches')).toHaveCount(0);
      await expect(latest.locator('.tutor__answer')).toHaveText(note.answers[lang]);
      await expect(latest.locator('.tutor__answer')).not.toContainText(/stock|received/i);
      await expect(latest.locator('a')).toHaveAttribute('href', '/programming/python?unit=' + note.unit);
    }
    await ask('what is a string in Rust?');
    await expect(latest.getByTestId('closest-matches')).toHaveCount(0);
    await expect(latest.locator('a')).toHaveAttribute('href', /^\/programming\/rust\?unit=/);
    await expect(latest).not.toContainText('Python');
    await ask('what is a moonbeam compiler in Rust?');
    await expect(latest.getByTestId('closest-matches').locator('a')).toHaveAttribute('href', '/programming/rust');
    await expect(latest).not.toContainText('Python');
  });
}

test('a linked list remains a data structures question', async ({ page }) => {
  await page.goto('/help');
  await page.getByLabel('Your question').fill('What is a linked list?');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page.getByRole('log').getByRole('link')).toHaveAttribute('href', '/learn/programming/linked-lists');
  await expect(page.locator('.tutor__answer')).toContainText(/linked list/i);
});

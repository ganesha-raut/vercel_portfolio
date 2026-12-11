export function isPortfolioImageSource(value: unknown): value is string {
  return typeof value === 'string' && /^(?:\/(?![\/\\])|https?:\/\/[^/\s]+|data:image\/[^;,]+[;,])/i.test(value);
}

export const PROJECT_SHOWCASE_COPY = {
  english: {
    compare: 'Compare projects', choose: 'Choose two projects', project: 'Project',
    purpose: 'What it does', category: 'Category', stack: 'Technologies', features: 'Key features',
    sources: 'Project sources', readme: 'Project documentation', unavailable: 'Not documented', followUps: 'Explore further',
    walkthrough: (title: string) => `How would someone use ${title}?`,
    architecture: (title: string) => `How does ${title} work according to its project documentation?`,
    demo: (title: string) => `Show me the live demo link for ${title}.`,
    comparison: (first: string, second: string) => `Compare ${first} and ${second}.`,
    comparisonIntro: (names: string) => `Use the comparison to see what ${names} do, which technologies they use, and what features are documented.`,
  },
  hindi: {
    compare: 'प्रोजेक्ट की तुलना', choose: 'दो प्रोजेक्ट चुनें', project: 'प्रोजेक्ट',
    purpose: 'यह क्या करता है', category: 'श्रेणी', stack: 'तकनीकें', features: 'मुख्य सुविधाएँ',
    sources: 'प्रोजेक्ट के स्रोत', readme: 'प्रोजेक्ट का दस्तावेज़', unavailable: 'जानकारी उपलब्ध नहीं है', followUps: 'आगे जानें',
    walkthrough: (title: string) => `${title} का इस्तेमाल कैसे करते हैं?`,
    architecture: (title: string) => `दस्तावेज़ के अनुसार ${title} कैसे काम करता है?`,
    demo: (title: string) => `${title} का लाइव डेमो लिंक दिखाएँ।`,
    comparison: (first: string, second: string) => `${first} और ${second} की तुलना करें।`,
    comparisonIntro: (names: string) => `तुलना में देखें कि ${names} क्या करते हैं, किन तकनीकों का उपयोग करते हैं और उनकी कौन-सी सुविधाएँ दर्ज हैं।`,
  },
  marathi: {
    compare: 'प्रोजेक्टची तुलना', choose: 'दोन प्रोजेक्ट निवडा', project: 'प्रोजेक्ट',
    purpose: 'तो काय करतो', category: 'प्रकार', stack: 'तंत्रज्ञान', features: 'मुख्य वैशिष्ट्ये',
    sources: 'प्रोजेक्टचे स्रोत', readme: 'प्रोजेक्टचे डॉक्युमेंटेशन', unavailable: 'माहिती नोंदवलेली नाही', followUps: 'आणखी जाणून घ्या',
    walkthrough: (title: string) => `${title} कसा वापरायचा?`,
    architecture: (title: string) => `डॉक्युमेंटेशननुसार ${title} कसा काम करतो?`,
    demo: (title: string) => `${title} ची लाईव्ह डेमो लिंक दाखवा.`,
    comparison: (first: string, second: string) => `${first} आणि ${second} यांची तुलना करा.`,
    comparisonIntro: (names: string) => `${names} काय करतात, कोणते तंत्रज्ञान वापरतात आणि कोणती वैशिष्ट्ये नोंदवली आहेत, हे तुलनेत पाहा.`,
  },
  marathish: {
    compare: 'Projects compare kara', choose: 'Don projects nivda', project: 'Project',
    purpose: 'Project kay karto', category: 'Category', stack: 'Technologies', features: 'Mukhya features',
    sources: 'Project che sources', readme: 'Project documentation', unavailable: 'Mahiti nondavleli nahi', followUps: 'Aankhi janun ghya',
    walkthrough: (title: string) => `${title} kasa vaparaycha?`,
    architecture: (title: string) => `Documentation nusar ${title} kasa kaam karto?`,
    demo: (title: string) => `${title} chi live demo link dakhva.`,
    comparison: (first: string, second: string) => `${first} ani ${second} yanchi tulana kara.`,
    comparisonIntro: (names: string) => `${names} kay kartat, konte technology vapartat, ani konte features nondavle aahet, he compare kara.`,
  },
};

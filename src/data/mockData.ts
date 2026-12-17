import { CURATED_VOCABULARY, CATEGORIES, VocabularyItem } from './vocab500';

export { CURATED_VOCABULARY, CATEGORIES };
export type { VocabularyItem };

export type LessonLevel = 'Beginner' | 'Elementary' | 'Intermediate' | 'Upper Intermediate' | 'Advanced';

export interface LessonSection {
  type: 'text' | 'dialogue' | 'vocabulary' | 'grammar' | 'writing' | 'speaking';
  titleKm: string;
  bodyKm?: string;
  bodyEn?: string;
  items?: { en: string; km: string; speaker?: string }[];
  writingPromptKm?: string;
  writingHintEn?: string;
}

export interface Lesson {
  id: string;
  titleEn: string;
  titleKm: string;
  level: LessonLevel;
  category: string;
  duration: string;
  descriptionKm: string;
  content: {
    sections: LessonSection[];
  };
}

export interface GrammarTopic {
  id: string;
  titleEn: string;
  titleKm: string;
  category: '12 Tenses' | 'Sentence Structure' | 'Parts of Speech' | 'Questions & Negatives';
  level: LessonLevel;
  summaryKm: string;
  structureEn: string;
  examples: { en: string; km: string; explanationKm: string }[];
}

export interface ListeningPassage {
  id: string;
  titleEn: string;
  titleKm: string;
  level: LessonLevel;
  transcriptEn: string;
  translationKm: string;
  keyPhrases: { en: string; km: string }[];
}

export type QuizQuestionType = 'multiple-choice' | 'fill-blank' | 'listening' | 'writing';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  questionEn: string;
  questionKm: string;
  audioText?: string; // used for listening questions
  options?: string[]; // used for multiple-choice, fill-blank, listening
  correctIndex?: number;
  acceptedAnswers?: string[]; // used for writing questions
  correctAnswerDisplay: string;
  explanationKm: string;
}

export const LESSON_LEVELS: Array<'ទាំងអស់' | LessonLevel> = [
  'ទាំងអស់',
  'Beginner',
  'Elementary',
  'Intermediate',
  'Upper Intermediate',
  'Advanced',
];

export const STRUCTURED_LESSONS: Lesson[] = [
  {
    id: 'l1',
    titleEn: 'Basic Greetings & Introductions',
    titleKm: 'ការសួស្តី និងការណែនាំខ្លួនជាមូលដ្ឋាន',
    level: 'Beginner',
    category: 'ការសន្ទនាទូទៅ',
    duration: '១០ នាທີ',
    descriptionKm: 'រៀនពីរបៀបសួស្តី សួរសុខទុក្ខ និងណែនាំខ្លួនជាភាសាអង់គ្លេសប្រកបដោយទំនុកចិត្ត។',
    content: {
      sections: [
        {
          type: 'text',
          titleKm: 'អត្ថបទអាន (Reading)',
          bodyEn: 'Hello! My name is Sokha. I am from Phnom Penh, Cambodia. I am learning English every day.',
          bodyKm: 'ការសួស្តីគឺជាជំហានដំបូងដ៏សំខាន់បំផុតនៅពេលអ្នកជួបមនុស្សថ្មី។ សូមអានអត្ថបទអង់គ្លេសខាងលើ ហើយហាត់ណែនាំខ្លួនឯង។',
        },
        {
          type: 'vocabulary',
          titleKm: 'ឃ្លាប្រចាំថ្ងៃ (Daily Phrases)',
          items: [
            { en: 'Hello, nice to meet you.', km: 'សួស្តី រីករាយដែលបានស្គាល់អ្នក។' },
            { en: 'Good morning! How are you?', km: 'អរុណសួស្តី! តើអ្នកសុខសប្បាយជាទេ?' },
            { en: 'I am fine, thank you.', km: 'ខ្ញុំសុខសប្បាយជាទេ អរគុណ។' },
            { en: 'Where are you from?', km: 'តើអ្នកមកពីប្រទេស ឬទីកន្លែងណា?' },
          ],
        },
        {
          type: 'dialogue',
          titleKm: 'ការសន្ទនាគំរូ (Practical Dialogue)',
          items: [
            { speaker: 'Anna', en: 'Hello! My name is Anna.', km: 'សួស្តី! ខ្ញុំឈ្មោះអានណា។' },
            { speaker: 'Bopha', en: 'Hi Anna, I am Bopha. Nice to meet you!', km: 'សួស្តីអានណា ខ្ញុំឈ្មោះបុប្ផា។ រីករាយដែលបានស្គាល់អ្នក!' },
            { speaker: 'Anna', en: 'Where are you from?', km: 'តើអ្នកមកពីណា?' },
            { speaker: 'Bopha', en: 'I am from Cambodia. And you?', km: 'ខ្ញុំមកពីប្រទេសកម្ពុជា។ ចុះអ្នកវិញ?' },
          ],
        },
        {
          type: 'grammar',
          titleKm: 'វេយ្យាករណ៍សង្ខេប (Grammar Focus)',
          bodyKm: 'ប្រើប្រាស់កិរិយាសព្ទ "To be" (am, is, are) ក្នុងការណែនាំខ្លួន៖ I am (ខ្ញុំគឺ), You are (អ្នកគឺ), He/She is (គាត់គឺ)។',
        },
        {
          type: 'speaking',
          titleKm: 'ហាត់និយាយ (Speaking Practice)',
          items: [
            { en: 'My name is Dara. I live in Cambodia.', km: 'ខ្ញុំឈ្មោះដារ៉ា។ ខ្ញុំរស់នៅប្រទេសកម្ពុជា។' },
          ],
        },
        {
          type: 'writing',
          titleKm: 'លំហាត់សរសេរ (Writing Exercise)',
          writingPromptKm: 'សូមសរសេរប្រយោគណែនាំឈ្មោះរបស់អ្នកជាភាសាអង់គ្លេស (ឧទាហរណ៍៖ My name is ...)',
          writingHintEn: 'My name is ...',
        },
      ],
    },
  },
  {
    id: 'l2',
    titleEn: 'Ordering Food at a Restaurant',
    titleKm: 'ការបញ្ជាទិញម្ហូបនៅភោជនីយដ្ឋាន',
    level: 'Beginner',
    category: 'អាហារ និងភេសជ្ជៈ',
    duration: '១៥ នាທີ',
    descriptionKm: 'រៀនឃ្លាសំខាន់ៗពេលចូលហាងបាយ កុម្ម៉ង់អាហារ និងសុំគិតប្រាក់ជាភាសាអង់គ្លេស។',
    content: {
      sections: [
        {
          type: 'text',
          titleKm: 'អត្ថបទអាន (Reading)',
          bodyEn: 'When you enter a restaurant, you can ask for the menu politely. Always say "please" and "thank you".',
          bodyKm: 'ពេលទៅភោជនីយដ្ឋាន ការចេះឃ្លាកុម្ម៉ង់ម្ហូបដោយគួរសមជាមួយ "Please" និង "Thank you" ធ្វើឱ្យការទំនាក់ទំនងកាន់តែប្រសើរ។',
        },
        {
          type: 'vocabulary',
          titleKm: 'ពាក្យគន្លឹះ និងឃ្លាប្រចាំថ្ងៃ',
          items: [
            { en: 'May I see the menu, please?', km: 'សូមមើលបញ្ជីមុខម្ហូបបន្តិចបានទេ?' },
            { en: 'I would like fried rice.', km: 'ខ្ញុំសុំបាយឆាមួយចាន។' },
            { en: 'Can I have the bill, please?', km: 'សូមគិតប្រាក់ផង។' },
          ],
        },
        {
          type: 'dialogue',
          titleKm: 'ការសន្ទនានៅក្នុងហាង (Dialogue)',
          items: [
            { speaker: 'Waiter', en: 'Good evening! Here is the menu.', km: 'សាយណ្ហសួស្តី! នេះជាបញ្ជីមុខម្ហូប។' },
            { speaker: 'Customer', en: 'Thank you. I would like fried rice and water.', km: 'អរគុណ។ ខ្ញុំសុំបាយឆា និងទឹកមួយដប។' },
            { speaker: 'Waiter', en: 'Sure. Anything else?', km: 'ចាសបាន។ តើចង់បានអ្វីផ្សេងទៀតទេ?' },
            { speaker: 'Customer', en: 'No, that is all. Thank you.', km: 'ទេ ប៉ុណ្ណឹងបានហើយ។ អរគុណ។' },
          ],
        },
        {
          type: 'writing',
          titleKm: 'លំហាត់សរសេរ (Writing Exercise)',
          writingPromptKm: 'សូមសរសេរប្រយោគកុម្ម៉ង់កាហ្វេមួយកែវដោយប្រើ "I would like ..."',
          writingHintEn: 'I would like a cup of coffee, please.',
        },
      ],
    },
  },
  {
    id: 'l3',
    titleEn: 'Daily Routines & Asking for Directions',
    titleKm: 'ទម្លាប់ប្រចាំថ្ងៃ និងការសួរផ្លូវក្នុងទីក្រុង',
    level: 'Elementary',
    category: 'ការធ្វើដំណើរ',
    duration: '១៥ នាທີ',
    descriptionKm: 'រៀនរៀបរាប់ពីទម្លាប់ប្រចាំថ្ងៃ និងសួររកទីតាំងនានាក្នុងទីក្រុងដោយប្រើ Present Simple។',
    content: {
      sections: [
        {
          type: 'text',
          titleKm: 'អត្ថបទអាន (Reading)',
          bodyEn: 'Every morning I walk to the bus station. Turn left at the corner and go straight for two minutes.',
          bodyKm: 'ពេលសួរផ្លូវ ឬនិយាយពីការធ្វើដំណើរប្រចាំថ្ងៃ យើងប្រើកិរិយាសព្ទបច្ចុប្បន្នកាលសាមញ្ញ និងពាក្យប្រាប់ទិសដៅ។',
        },
        {
          type: 'vocabulary',
          titleKm: 'ឃ្លាប្រាប់ទិសដៅ (Directions)',
          items: [
            { en: 'Excuse me, where is the hospital?', km: 'សូមអភ័យទោស តើមន្ទីរពេទ្យនៅឯណា?' },
            { en: 'Turn left at the traffic light.', km: 'បត់ឆ្វេងនៅភ្លើងស្តុប។' },
            { en: 'Go straight ahead.', km: 'ដើរត្រង់ទៅមុខ។' },
            { en: 'It is across from the bank.', km: 'វានៅទល់មុខធនាគារ។' },
          ],
        },
        {
          type: 'dialogue',
          titleKm: 'ការសន្ទនាសួរផ្លូវ (Dialogue)',
          items: [
            { speaker: 'Tourist', en: 'Excuse me, how do I get to the museum?', km: 'សូមអភ័យទោស តើទៅសារមន្ទីរតាមផ្លូវណា?' },
            { speaker: 'Local', en: 'Go straight and turn right after the market.', km: 'ទៅត្រង់ ហើយបត់ស្តាំបន្ទាប់ពីផ្សារ។' },
          ],
        },
        {
          type: 'writing',
          titleKm: 'លំហាត់សរសេរ (Writing Exercise)',
          writingPromptKm: 'សរសេរប្រយោគប្រាប់ទម្លាប់ពេលព្រឹករបស់អ្នក (ឧទាហរណ៍៖ I wake up at 6 AM.)',
          writingHintEn: 'I wake up at 6 AM every day.',
        },
      ],
    },
  },
  {
    id: 'l4',
    titleEn: 'Workplace Communication & Interviews',
    titleKm: 'ការទំនាក់ទំនងកន្លែងធ្វើការ និងការសម្ភាសន៍ការងារ',
    level: 'Intermediate',
    category: 'ការងារ និងអាជីវកម្ម',
    duration: '២០ នាທີ',
    descriptionKm: 'សរសេរអ៊ីមែលផ្លូវការ ការណែនាំបទពិសោធន៍ការងារ និងការប្រជុំក្រុម។',
    content: {
      sections: [
        {
          type: 'text',
          titleKm: 'អត្ថបទអាន (Reading)',
          bodyEn: 'In a job interview, speak clearly about your skills and past experience. Prepare specific examples of teamwork.',
          bodyKm: 'ក្នុងការសម្ភាសន៍ការងារ អ្នកគួរលើកឡើងពីជំនាញ និងបទពិសោធន៍ជាក់ស្តែងប្រកបដោយទំនុកចិត្ត។',
        },
        {
          type: 'dialogue',
          titleKm: 'ការសន្ទនាសម្ភាសន៍ (Interview Dialogue)',
          items: [
            { speaker: 'Interviewer', en: 'Tell me about your work experience.', km: 'សូមរៀបរាប់ពីបទពិសោធន៍ការងាររបស់អ្នក។' },
            { speaker: 'Candidate', en: 'I have worked in customer service for three years.', km: 'ខ្ញុំបានធ្វើការផ្នែកសេវាកម្មអតិថិជនអស់រយៈពេលបីឆ្នាំ។' },
          ],
        },
        {
          type: 'grammar',
          titleKm: 'វេយ្យាករណ៍៖ Present Perfect សម្រាប់បទពិសោធន៍',
          bodyKm: 'ប្រើ Subject + have/has + V3 ដើម្បីរៀបរាប់បទពិសោធន៍ពីអតីតកាលមកដល់បច្ចុប្បន្ន (ឧ. I have worked...)។',
        },
        {
          type: 'writing',
          titleKm: 'លំហាត់សរសេរ (Writing Exercise)',
          writingPromptKm: 'សរសេរប្រយោគមួយប្រើ "I have worked..." ឬ "I can..." ដើម្បីបង្ហាញជំនាញរបស់អ្នក។',
          writingHintEn: 'I can communicate effectively in a team.',
        },
      ],
    },
  },
  {
    id: 'l5',
    titleEn: 'Critical Discussion & Expressing Opinions',
    titleKm: 'ការបញ្ចេញមតិយោបល់ និងការពិភាក្សាស៊ីជម្រៅ',
    level: 'Upper Intermediate',
    category: 'ការសន្ទនាទូទៅ',
    duration: '២៥ នាທີ',
    descriptionKm: 'រៀនឃ្លាបញ្ចេញមតិយោបល់ ការយល់ស្រប និងការមិនយល់ស្របដោយគួរសមក្នុងការពិភាក្សា។',
    content: {
      sections: [
        {
          type: 'text',
          titleKm: 'អត្ថបទអាន (Reading)',
          bodyEn: 'Technology connects learners worldwide. However, consistent daily practice remains essential for fluency.',
          bodyKm: 'បច្ចេកវិទ្យាជួយភ្ជាប់អ្នកសិក្សាជុំវិញពិភពលោក ប៉ុន្តែការអនុវត្តប្រចាំថ្ងៃនៅតែជាកត្តាសំខាន់បំផុត។',
        },
        {
          type: 'vocabulary',
          titleKm: 'ឃ្លាបញ្ចេញមតិ (Opinion Phrases)',
          items: [
            { en: 'In my opinion, daily reading helps a lot.', km: 'តាមគំនិតរបស់ខ្ញុំ ការអានប្រចាំថ្ងៃជួយបានច្រើន។' },
            { en: 'I see your point, however...', km: 'ខ្ញុំយល់ពីចំណុចរបស់អ្នក ប៉ុន្តែ...' },
            { en: 'On the other hand, we should consider...', km: 'ម្យ៉ាងវិញទៀត យើងគួរពិចារណា...' },
          ],
        },
        {
          type: 'writing',
          titleKm: 'លំហាត់សរសេរ (Writing Exercise)',
          writingPromptKm: 'សរសេរមតិយោបល់របស់អ្នកអំពីការរៀនតាមទូរសព្ទដោយផ្តើមពី "In my opinion, ..."',
          writingHintEn: 'In my opinion, mobile apps make learning convenient.',
        },
      ],
    },
  },
  {
    id: 'l6',
    titleEn: 'Academic Writing & Nuanced Arguments',
    titleKm: 'ការសរសេរសំណេរសិក្សា និងការលើកហេតុផលកម្រិតខ្ពស់',
    level: 'Advanced',
    category: 'ការងារ និងអាជីវកម្ម',
    duration: '៣០ នាທີ',
    descriptionKm: 'ប្រើប្រាស់ពាក្យភ្ជាប់សេចក្តីផ្លូវការ ប្រយោគលក្ខខណ្ឌកម្រិតខ្ពស់ និងការសង្ខេបអត្ថបទ។',
    content: {
      sections: [
        {
          type: 'text',
          titleKm: 'អត្ថបទអាន (Reading)',
          bodyEn: 'Although bilingual education requires sustained effort, it fosters cognitive flexibility and cross-cultural empathy.',
          bodyKm: 'ទោះបីជាការអប់រំទ្វេភាសាទាមទារការប្រឹងប្រែងជាបន្តបន្ទាប់ក៏ដោយ វាជួយបង្កើនភាពបត់បែននៃការគិត និងការយល់ចិត្តរវាងវប្បធម៌។',
        },
        {
          type: 'grammar',
          titleKm: 'វេយ្យាករណ៍កម្រិតខ្ពស់ (Concessive Clauses)',
          bodyKm: 'ប្រើ "Although / Even though + Clause" និង "Despite / In spite of + Noun/Gerund" ដើម្បីភ្ជាប់គំនិតផ្ទុយគ្នា។',
        },
        {
          type: 'vocabulary',
          titleKm: 'ពាក្យផ្លូវការ (Formal Connectors)',
          items: [
            { en: 'Furthermore, digital literacy empowers youth.', km: 'លើសពីនេះទៅទៀត អក្ខរកម្មឌីជីថលផ្តល់អំណាចដល់យុវជន។' },
            { en: 'Consequently, productivity increased significantly.', km: 'ជាលទ្ធផល ផលិតភាពបានកើនឡើងយ៉ាងខ្លាំង។' },
          ],
        },
        {
          type: 'writing',
          titleKm: 'លំហាត់សរសេរ (Writing Exercise)',
          writingPromptKm: 'សរសេរប្រយោគមួយដោយប្រើ "Although ..." ឬ "Furthermore, ..."',
          writingHintEn: 'Although English grammar seems complex, practice makes it clear.',
        },
      ],
    },
  },
];

// All 12 English Tenses + Sentence Structure + Parts of Speech + Questions & Negatives
export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'g1',
    titleEn: '1. Present Simple Tense',
    titleKm: '១. កាលបច្ចុប្បន្នកាលសាមញ្ញ',
    category: '12 Tenses',
    level: 'Beginner',
    summaryKm: 'ប្រើសម្រាប់ទម្លាប់ប្រចាំថ្ងៃ ការពិតទូទៅ និងកាលវិភាគ។',
    structureEn: 'S + V1 (s/es for he/she/it)',
    examples: [
      { en: 'I study English every day.', km: 'ខ្ញុំរៀនភាសាអង់គ្លេសរាល់ថ្ងៃ។', explanationKm: 'ប្រធាន I ប្រើ V1 ធម្មតា (study)។' },
      { en: 'She speaks English clearly.', km: 'គាត់និយាយភាសាអង់គ្លេសច្បាស់។', explanationKm: 'ប្រធាន She ត្រូវថែម s នៅលើកិរិយាសព្ទ (speaks)។' },
    ],
  },
  {
    id: 'g2',
    titleEn: '2. Present Continuous Tense',
    titleKm: '២. កាលបច្ចុប្បន្នកំពុងបន្ត',
    category: '12 Tenses',
    level: 'Beginner',
    summaryKm: 'ប្រើសម្រាប់សកម្មភាពដែលកំពុងកើតឡើងនៅពេលនិយាយ ឬក្នុងអំឡុងពេលបច្ចុប្បន្ន។',
    structureEn: 'S + am/is/are + V-ing',
    examples: [
      { en: 'I am reading a lesson now.', km: 'ខ្ញុំកំពុងអានមេរៀនឥឡូវនេះ។', explanationKm: 'am + reading បង្ហាញសកម្មភាពកំពុងធ្វើ។' },
    ],
  },
  {
    id: 'g3',
    titleEn: '3. Present Perfect Tense',
    titleKm: '៣. កាលបច្ចុប្បន្នកាលបរិបូរណ៍',
    category: '12 Tenses',
    level: 'Intermediate',
    summaryKm: 'ប្រើសម្រាប់សកម្មភាពដែលបានកើតឡើងក្នុងអតីតកាល ហើយមានឥទ្ធិពលដល់បច្ចុប្បន្ន ឬបទពិសោធន៍ជីវិត។',
    structureEn: 'S + have/has + V3 (Past Participle)',
    examples: [
      { en: 'I have visited Angkor Wat twice.', km: 'ខ្ញុំធ្លាប់បានទៅទស្សនាអង្គរវត្តពីរដងហើយ។', explanationKm: 'have + visited បង្ហាញបទពិសោធន៍។' },
    ],
  },
  {
    id: 'g4',
    titleEn: '4. Present Perfect Continuous Tense',
    titleKm: '៤. កាលបច្ចុប្បន្នកាលបរិបូរណ៍កំពុងបន្ត',
    category: '12 Tenses',
    level: 'Upper Intermediate',
    summaryKm: 'ប្រើសម្រាប់សកម្មភាពដែលចាប់ផ្តើមពីអតីតកាល ហើយបន្តមកដល់បច្ចុប្បន្ន។',
    structureEn: 'S + have/has + been + V-ing',
    examples: [
      { en: 'She has been studying English for two years.', km: 'គាត់បានកំពុងរៀនភាសាអង់គ្លេសអស់រយៈពេលពីរឆ្នាំហើយ។', explanationKm: 'បញ្ជាក់រយៈពេលបន្តជាប់ (for two years)។' },
    ],
  },
  {
    id: 'g5',
    titleEn: '5. Past Simple Tense',
    titleKm: '៥. កាលអតីតកាលសាមញ្ញ',
    category: '12 Tenses',
    level: 'Elementary',
    summaryKm: 'ប្រើសម្រាប់សកម្មភាពដែលបានកើតឡើង និងបញ្ចប់សព្វគ្រប់ក្នុងអតីតកាល។',
    structureEn: 'S + V2 (ed or irregular)',
    examples: [
      { en: 'We watched an English movie yesterday.', km: 'ពួកយើងបានមើលភាពយន្តអង់គ្លេសកាលពីម្សិលមិញ។', explanationKm: 'watched គឺជា V2 របស់ watch។' },
    ],
  },
  {
    id: 'g6',
    titleEn: '6. Past Continuous Tense',
    titleKm: '៦. កាលអតីតកាលកំពុងបន្ត',
    category: '12 Tenses',
    level: 'Elementary',
    summaryKm: 'ប្រើសម្រាប់សកម្មភាពដែលកំពុងបន្តនៅចំណុចពេលជាក់លាក់មួយក្នុងអតីតកាល។',
    structureEn: 'S + was/were + V-ing',
    examples: [
      { en: 'I was studying at 8 PM last night.', km: 'ខ្ញុំកំពុងសិក្សានៅម៉ោង ៨ យប់មិញ។', explanationKm: 'was + studying បង្ហាញសកម្មភាពកំពុងបន្តក្នុងអតីតកាល។' },
    ],
  },
  {
    id: 'g7',
    titleEn: '7. Past Perfect Tense',
    titleKm: '៧. កាលអតីតកាលបរិបូរណ៍',
    category: '12 Tenses',
    level: 'Intermediate',
    summaryKm: 'ប្រើសម្រាប់សកម្មភាពដែលកើតឡើងមុនសកម្មភាពមួយទៀតក្នុងអតីតកាល។',
    structureEn: 'S + had + V3',
    examples: [
      { en: 'The bus had left before I arrived.', km: 'ឡានក្រុងបានចេញទៅបាត់មុនពេលខ្ញុំមកដល់។', explanationKm: 'had left កើតឡើងមុន arrived។' },
    ],
  },
  {
    id: 'g8',
    titleEn: '8. Past Perfect Continuous Tense',
    titleKm: '៨. កាលអតីតកាលបរិបូរណ៍កំពុងបន្ត',
    category: '12 Tenses',
    level: 'Upper Intermediate',
    summaryKm: 'បញ្ជាក់ពីរយៈពេលនៃសកម្មភាពដែលកំពុងបន្តមុនពេលមានហេតុការណ៍អតីតកាលមួយទៀត។',
    structureEn: 'S + had + been + V-ing',
    examples: [
      { en: 'He had been working for hours before he rested.', km: 'គាត់បានធ្វើការជាច្រើនម៉ោងមុនពេលគាត់សម្រាក។', explanationKm: 'had been working បង្ហាញរយៈពេលបន្ត។' },
    ],
  },
  {
    id: 'g9',
    titleEn: '9. Future Simple Tense',
    titleKm: '៩. កាលអនាគតកាលសាមញ្ញ',
    category: '12 Tenses',
    level: 'Elementary',
    summaryKm: 'ប្រើសម្រាប់ការសម្រេចចិត្តភ្លាមៗ ការសន្យា ឬការទស្សន៍ទាយអនាគត។',
    structureEn: 'S + will + V1',
    examples: [
      { en: 'We will travel to Siem Reap tomorrow.', km: 'ពួកយើងនឹងធ្វើដំណើរទៅសៀមរាបថ្ងៃស្អែក។', explanationKm: 'will + travel បង្ហាញអនាគតកាល។' },
    ],
  },
  {
    id: 'g10',
    titleEn: '10. Future Continuous Tense',
    titleKm: '១០. កាលអនាគតកាលកំពុងបន្ត',
    category: '12 Tenses',
    level: 'Intermediate',
    summaryKm: 'ប្រើសម្រាប់សកម្មភាពដែលនឹងកំពុងកើតឡើងនៅពេលជាក់លាក់មួយក្នុងអនាគត។',
    structureEn: 'S + will + be + V-ing',
    examples: [
      { en: 'This time tomorrow, I will be flying to Singapore.', km: 'ពេលនេះថ្ងៃស្អែក ខ្ញុំនឹងកំពុងហោះហើរទៅសិង្ហបុរី។', explanationKm: 'will be + flying។' },
    ],
  },
  {
    id: 'g11',
    titleEn: '11. Future Perfect Tense',
    titleKm: '១១. កាលអនាគតកាលបរិបូរណ៍',
    category: '12 Tenses',
    level: 'Upper Intermediate',
    summaryKm: 'ប្រើសម្រាប់សកម្មភាពដែលនឹងត្រូវបានបញ្ចប់មុនពេលកំណត់មួយក្នុងអនាគត។',
    structureEn: 'S + will + have + V3',
    examples: [
      { en: 'By next month, I will have learned 500 words.', km: 'ត្រឹមខែក្រោយ ខ្ញុំនឹងរៀនចេះ ៥០០ ពាក្យហើយ។', explanationKm: 'will have + learned។' },
    ],
  },
  {
    id: 'g12',
    titleEn: '12. Future Perfect Continuous Tense',
    titleKm: '១២. កាលអនាគតកាលបរិបូរណ៍កំពុងបន្ត',
    category: '12 Tenses',
    level: 'Advanced',
    summaryKm: 'បញ្ជាក់រយៈពេលបន្តនៃសកម្មភាពរហូតដល់ចំណុចពេលមួយក្នុងអនាគត។',
    structureEn: 'S + will + have + been + V-ing',
    examples: [
      { en: 'By December, she will have been teaching for ten years.', km: 'ត្រឹមខែធ្នូ គាត់នឹងបានបង្រៀនអស់រយៈពេលដប់ឆ្នាំហើយ។', explanationKm: 'will have been + teaching។' },
    ],
  },
  {
    id: 'g13',
    titleEn: 'Sentence Structure (SVO)',
    titleKm: 'រចនាសម្ព័ន្ធប្រយោគ (ប្រធាន + កិរិយាសព្ទ + កម្មវត្ថុ)',
    category: 'Sentence Structure',
    level: 'Beginner',
    summaryKm: 'ប្រយោគអង់គ្លេសមូលដ្ឋានត្រូវរៀបតាមលំដាប់ Subject + Verb + Object។',
    structureEn: 'Subject + Verb + Object (+ Place + Time)',
    examples: [
      { en: 'Dara drinks coffee at home every morning.', km: 'ដារ៉ាផឹកកាហ្វេនៅផ្ទះរាល់ព្រឹក។', explanationKm: 'Dara (S) + drinks (V) + coffee (O) + at home (Place) + every morning (Time)។' },
    ],
  },
  {
    id: 'g14',
    titleEn: 'Parts of Speech',
    titleKm: 'ថ្នាក់ពាក្យទាំង ៨ ក្នុងភាសាអង់គ្លេស',
    category: 'Parts of Speech',
    level: 'Beginner',
    summaryKm: 'រួមមាន Noun (នាម), Pronoun (សព្វនាម), Verb (កិរិយាសព្ទ), Adjective (គុណនាម), Adverb (គុណកិរិយា), Preposition (ធ្នាក់), Conjunction (ឈ្នាប់), Interjection (ឧទានសព្ទ)។',
    structureEn: 'Noun / Pronoun / Verb / Adj / Adv / Prep / Conj / Interj',
    examples: [
      { en: 'The smart student speaks clearly.', km: 'សិស្សឆ្លាតនិយាយយ៉ាងច្បាស់លាស់។', explanationKm: 'smart (Adj), student (Noun), speaks (Verb), clearly (Adv)។' },
    ],
  },
  {
    id: 'g15',
    titleEn: 'Forming Questions (Yes/No & Wh-)',
    titleKm: 'ការបង្កើតប្រយោគសំណួរ',
    category: 'Questions & Negatives',
    level: 'Beginner',
    summaryKm: 'ប្រើ Do/Does/Did ឬ កិរិយាសព្ទជំនួយ (am/is/are/can/will) ដាក់មុខប្រធាន ឬប្រើ What, Where, When, Why, How។',
    structureEn: '(Wh-word) + Auxiliary + Subject + Main Verb?',
    examples: [
      { en: 'Do you like Khmer food?', km: 'តើអ្នកចូលចិត្តម្ហូបខ្មែរទេ?', explanationKm: 'ប្រើ Do នៅខាងមុខប្រធាន you។' },
      { en: 'Where do you live?', km: 'តើអ្នករស់នៅឯណា?', explanationKm: 'Where + do + you + live?' },
    ],
  },
  {
    id: 'g16',
    titleEn: 'Negative Sentences',
    titleKm: 'ការបង្កើតប្រយោគបដិសេធ',
    category: 'Questions & Negatives',
    level: 'Beginner',
    summaryKm: 'បន្ថែម "not" ក្រោយកិរិយាសព្ទជំនួយ (do not, does not, did not, is not, cannot, will not)។',
    structureEn: 'Subject + Auxiliary + not + Base Verb',
    examples: [
      { en: 'I do not drink coffee at night.', km: 'ខ្ញុំមិនផឹកកាហ្វេនៅពេលយប់ទេ។', explanationKm: 'do not + drink (V1 ដើម)។' },
      { en: 'She did not go to work yesterday.', km: 'គាត់មិនបានទៅធ្វើការកាលពីម្សិលមិញទេ។', explanationKm: 'did not + go (ប្រើ V1 ដើម មិនប្រើ went ទេ)។' },
    ],
  },
];

export const LISTENING_PASSAGES: ListeningPassage[] = [
  {
    id: 'lp1',
    titleEn: 'Morning Routine in Phnom Penh',
    titleKm: 'ទម្លាប់ពេលព្រឹកនៅរាជធានីភ្នំពេញ',
    level: 'Beginner',
    transcriptEn: 'Good morning! My name is Bopha. Every day I wake up at six o clock. I drink a glass of water and eat rice for breakfast. Then I study ten new English words before going to school.',
    translationKm: 'អរុណសួស្តី! ខ្ញុំឈ្មោះបុប្ផា។ រាល់ថ្ងៃខ្ញុំភ្ញាក់នៅម៉ោងប្រាំមួយ។ ខ្ញុំផឹកទឹកមួយកែវ និងញ៉ាំបាយសម្រាប់អាហារពេលព្រឹក។ បន្ទាប់មកខ្ញុំរៀនពាក្យអង់គ្លេសថ្មីដប់ពាក្យមុនពេលទៅសាលារៀន។',
    keyPhrases: [
      { en: 'wake up at six o clock', km: 'ភ្ញាក់ពីគេងនៅម៉ោងប្រាំមួយ' },
      { en: 'study ten new words', km: 'រៀនពាក្យថ្មីដប់ពាក្យ' },
    ],
  },
  {
    id: 'lp2',
    titleEn: 'At the Fruit Market',
    titleKm: 'នៅឯផ្សារលក់ផ្លែឈើ',
    level: 'Elementary',
    transcriptEn: 'Excuse me, how much are these sweet mangoes? They are two dollars per kilogram. Could I have two kilograms, please? Here you go, thank you very much!',
    translationKm: 'សូមអភ័យទោស តើស្វាយផ្អែមទាំងនេះថ្លៃប៉ុន្មាន? មួយគីឡូក្រាមតម្លៃពីរដុល្លារ។ តើខ្ញុំសុំទិញពីរគីឡូក្រាមបានទេ? នេះជូនអ្នក អរគុណច្រើន!',
    keyPhrases: [
      { en: 'how much are these', km: 'តើទាំងនេះថ្លៃប៉ុន្មាន' },
      { en: 'per kilogram', km: 'ក្នុងមួយគីឡូក្រាម' },
    ],
  },
  {
    id: 'lp3',
    titleEn: 'Preparing for a Job Interview',
    titleKm: 'ការត្រៀមខ្លួនសម្រាប់ការសម្ភាសន៍ការងារ',
    level: 'Intermediate',
    transcriptEn: 'Preparing well for a job interview builds confidence. Research the company, practice answering common questions in English, and arrive ten minutes early. Always thank the interviewer politely.',
    translationKm: 'ការត្រៀមខ្លួនឱ្យបានល្អសម្រាប់ការសម្ភាសន៍ការងារជួយបង្កើនទំនុកចិត្ត។ ស្រាវជ្រាវអំពីក្រុមហ៊ុន ហាត់ឆ្លើយសំណួរទូទៅជាភាសាអង់គ្លេស និងទៅដល់មុនម៉ោងដប់នាទី។ ត្រូវអរគុណអ្នកសម្ភាសន៍ដោយគួរសមជានិច្ច។',
    keyPhrases: [
      { en: 'builds confidence', km: 'បង្កើនទំនុកចិត្ត' },
      { en: 'arrive ten minutes early', km: 'ទៅដល់មុនម៉ោងដប់នាទី' },
    ],
  },
];

export const PRONUNCIATION_PHRASES = [
  { id: 'p1', en: 'Hello, nice to meet you.', km: 'សួស្តី រីករាយដែលបានស្គាល់អ្នក។', phonetic: '/həˈloʊ, naɪs tuː miːt juː/' },
  { id: 'p2', en: 'Thank you very much for your help.', km: 'អរគុណច្រើនសម្រាប់ការជួយរបស់អ្នក។', phonetic: '/ˈθæŋk juː ˈvɛri mʌtʃ fɔːr jʊr hɛlp/' },
  { id: 'p3', en: 'Could you please speak more slowly?', km: 'តើអ្នកអាចនិយាយយឺតៗបន្តិចបានទេ?', phonetic: '/kʊd juː pliːz spiːk mɔːr ˈsloʊli/' },
  { id: 'p4', en: 'I am learning English every day.', km: 'ខ្ញុំកំពុងរៀនភាសាអង់គ្លេសរាល់ថ្ងៃ។', phonetic: '/aɪ æm ˈlɜːrnɪŋ ˈɪŋɡlɪʃ ˈɛvri deɪ/' },
  { id: 'p5', en: 'Where is the nearest train station?', km: 'តើស្ថានីយរថភ្លើងដែលជិតជាងគេនៅឯណា?', phonetic: '/wɛr ɪz ðə ˈnɪrəst treɪn ˈsteɪʃən/' },
];

export const SAMPLE_QUIZZES: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'multiple-choice',
    questionEn: 'What is the correct translation for "សួស្តី"?',
    questionKm: 'តើពាក្យ "សួស្តី" ត្រូវនឹងភាសាអង់គ្លេសមួយណា?',
    options: ['Goodbye', 'Hello', 'Thank you', 'Sorry'],
    correctIndex: 1,
    correctAnswerDisplay: 'Hello',
    explanationKm: 'Hello មានន័យថា សួស្តី។',
  },
  {
    id: 'q2',
    type: 'fill-blank',
    questionEn: 'Choose the correct form: "She _____ to work every day."',
    questionKm: 'បំពេញចន្លោះឱ្យបានត្រឹមត្រូវ៖ "She _____ to work every day."',
    options: ['go', 'going', 'goes', 'gone'],
    correctIndex: 2,
    correctAnswerDisplay: 'goes',
    explanationKm: 'សម្រាប់ប្រធានបុគ្គលទី៣ឯកវចនៈ (She/He/It) ក្នុង Present Simple ត្រូវថែម es (goes)។',
  },
  {
    id: 'q3',
    type: 'listening',
    questionEn: 'Listen to the audio and select the matching Khmer meaning.',
    questionKm: 'ចុចស្តាប់សំឡេង រួចជ្រើសរើសអត្ថន័យភាសាខ្មែរត្រឹមត្រូវ៖',
    audioText: 'Delicious',
    options: ['ឆ្ងាញ់', 'ជូរ', 'លឿន', 'អស់កម្លាំង'],
    correctIndex: 0,
    correctAnswerDisplay: 'ឆ្ងាញ់',
    explanationKm: 'ពាក្យ Delicious មានន័យថា ឆ្ងាញ់។',
  },
  {
    id: 'q4',
    type: 'writing',
    questionEn: 'Write the English word for "អរគុណ":',
    questionKm: 'សរសេរជាភាសាអង់គ្លេសសម្រាប់ពាក្យ "អរគុណ"៖',
    acceptedAnswers: ['thank you', 'thanks'],
    correctAnswerDisplay: 'Thank you',
    explanationKm: 'អរគុណ ជាភាសាអង់គ្លេសគឺ Thank you ឬ Thanks។',
  },
  {
    id: 'q5',
    type: 'multiple-choice',
    questionEn: 'Which sentence is in Past Simple Tense?',
    questionKm: 'តើប្រយោគណាមួយស្ថិតក្នុងកាលអតីតកាលសាមញ្ញ (Past Simple)?',
    options: [
      'I will go to school.',
      'I am studying English.',
      'I played football yesterday.',
      'I like drinking coffee.',
    ],
    correctIndex: 2,
    correctAnswerDisplay: 'I played football yesterday.',
    explanationKm: 'played គឺជា Verb 2 និងមានពាក្យ yesterday បញ្ជាក់ពីអតីតកាល។',
  },
];

// Deterministic offline quiz generator from local vocabulary & grammar data
export function generateDeterministicQuiz(seed = 1, count = 6): QuizQuestion[] {
  const pool = CURATED_VOCABULARY.slice(0, 80);
  const questions: QuizQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const idx = (seed * 7 + i * 11) % pool.length;
    const item = pool[idx];
    const distractor1 = pool[(idx + 5) % pool.length];
    const distractor2 = pool[(idx + 13) % pool.length];
    const distractor3 = pool[(idx + 23) % pool.length];

    const mode = i % 4;
    if (mode === 0) {
      // Multiple choice EN -> KM
      const options = [item.khmer, distractor1.khmer, distractor2.khmer, distractor3.khmer];
      const shift = (seed + i) % 4;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      const correctIndex = rotated.indexOf(item.khmer);
      questions.push({
        id: `gen_mc_${seed}_${i}`,
        type: 'multiple-choice',
        questionEn: `What does "${item.english}" mean in Khmer?`,
        questionKm: `តើពាក្យ "${item.english}" មានន័យយ៉ាងដូចម្តេច?`,
        options: rotated,
        correctIndex,
        correctAnswerDisplay: item.khmer,
        explanationKm: `${item.english} (${item.phonetic}) មានន័យថា "${item.khmer}"។ ឧទាហរណ៍៖ ${item.exampleEn}`,
      });
    } else if (mode === 1) {
      // Listening question
      const options = [item.english, distractor1.english, distractor2.english, distractor3.english];
      const shift = (seed + i + 1) % 4;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      const correctIndex = rotated.indexOf(item.english);
      questions.push({
        id: `gen_list_${seed}_${i}`,
        type: 'listening',
        questionEn: 'Listen to the word and choose what you hear.',
        questionKm: 'ស្តាប់សំឡេង រួចជ្រើសរើសពាក្យអង់គ្លេសដែលអ្នកបានឮ៖',
        audioText: item.english,
        options: rotated,
        correctIndex,
        correctAnswerDisplay: `${item.english} (${item.khmer})`,
        explanationKm: `សំឡេងដែលអ្នកបានឮគឺ "${item.english}" (${item.khmer})។`,
      });
    } else if (mode === 2) {
      // Fill-in-the-blank from grammar or vocabulary
      const blankSentence = item.exampleEn.replace(new RegExp(`\\b${item.english}\\b`, 'i'), '_____');
      const hasBlank = blankSentence.includes('_____');
      const options = [item.english, distractor1.english, distractor2.english, distractor3.english];
      const shift = (seed + i + 2) % 4;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      const correctIndex = rotated.indexOf(item.english);
      questions.push({
        id: `gen_fb_${seed}_${i}`,
        type: 'fill-blank',
        questionEn: hasBlank ? blankSentence : `Choose the English word for "${item.khmer}":`,
        questionKm: hasBlank
          ? `បំពេញពាក្យអង់គ្លេសក្នុងប្រយោគ៖ "${blankSentence}" (${item.exampleKm})`
          : `ជ្រើសរើសពាក្យត្រូវនឹង "${item.khmer}"៖`,
        options: rotated,
        correctIndex,
        correctAnswerDisplay: item.english,
        explanationKm: `ពាក្យត្រឹមត្រូវគឺ "${item.english}" (${item.khmer})។`,
      });
    } else {
      // Writing question
      questions.push({
        id: `gen_wr_${seed}_${i}`,
        type: 'writing',
        questionEn: `Type the English word for "${item.khmer}":`,
        questionKm: `សរសេរជាភាសាអង់គ្លេសសម្រាប់ពាក្យ "${item.khmer}"៖`,
        acceptedAnswers: [item.english.toLowerCase().trim()],
        correctAnswerDisplay: item.english,
        explanationKm: `"${item.khmer}" ជាភាសាអង់គ្លេសសរសេរថា "${item.english}" (${item.phonetic})។`,
      });
    }
  }

  return questions;
}

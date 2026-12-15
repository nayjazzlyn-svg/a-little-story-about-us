import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { StoryStageId } from '../types/story';
import {
  BocilJokeChatScene,
  FirstEncounterInteractiveChat,
  InstagramDMChatCard,
  JealousyToMutualScene,
  KabarSebelumMainScene,
  MapWarpTransition,
  MorningNightLoopScene,
  RobloxChatScene,
  RobloxToInstagramTransitionScene,
  VoiceChatScene,
} from './StoryVisuals';
import { TypingText } from './TypingText';

const LAKE_IMAGE = '/src/assets/images/story_lake_twilight_1797257607569.jpg';
const BRIDGE_IMAGE = '/src/assets/images/story_starlit_bridge_1797257607969.jpg';
const LETTER_IMAGE = '/src/assets/images/story_night_letter_1797257607966.jpg';

interface StoryChaptersProps {
  chapterId: Exclude<StoryStageId, 'opening' | 'final' | 'yes-flow' | 'not-ready-flow'>;
  abunReply: string;
  onSaveAbunReply: (reply: string) => void;
  onNext: () => void;
  onPrev: () => void;
}

interface ChapterConfig {
  number: string;
  label: string;
  title: string;
  paragraphs: string[];
}

const CHAPTER_DATA: Record<
  Exclude<StoryStageId, 'opening' | 'final' | 'yes-flow' | 'not-ready-flow'>,
  ChapterConfig
> = {
  ch1: {
    number: 'Chapter 01',
    label: 'Pertemuan Random Kita',
    title: 'Semua Berawal dari Roblox.',
    paragraphs: [
      'Waktu itu aku cuma lagi iseng buka Roblox sendirian, soalnya memang lagi nggak punya teman main.',
      'Pas lagi muter-muter di map Indo Hangout, aku ngeliat kamu juga lagi sendirian, asyik mancing di pinggir danau.',
      'Karena lihat nama kamu Aca, aku langsung kepikiran buat becanda soal Abun Sungkar—artis yang dikenal bucin banget sama Aca. Lumayan lah buat alesan nyapa biar nggak canggung.',
      'Aku nyamperin kamu dan bilang: "Aca, mana Abunnya?" Dari pertanyaan random itulah kita mulai ngobrol dan kenalan.',
    ],
  },
  ch2: {
    number: 'Chapter 02',
    label: 'Momen Kecil Berdua',
    title: 'Momen Kecil Berdua.',
    paragraphs: [
      'Nggak butuh waktu lama buat aku sadar kalau kamu nggak suka suasana yang terlalu ribut. Waktu ada beberapa pemain yang bikin rusuh dan ganggu ketenangan sekitar, aku coba usir mereka biar suasana balik nyaman buat kamu.',
      'Habis itu, aku pakai fitur carry di Roblox buat gendong kamu jalan-jalan santai di map.',
      'Tapi di tengah jalan kita ketemu dua pemain cewek. Aku sempat keasyikan ngobrol sama mereka dan lupa waktu.',
      'Nggak lama kemudian, kamu tiba-tiba keluar dari game.',
    ],
  },
  ch3: {
    number: 'Chapter 03',
    label: 'Kamu Pergi ke Mana?',
    title: 'Aku Kira Kamu Udah Pergi.',
    paragraphs: [
      'Awalnya aku mikir kamu cuma teman baru yang kebetulan ketemu aja di game.',
      'Tapi pas kamu keluar dan nggak balik lagi ke map sebelumnya, aku malah kepikiran dan bertanya-tanya kamu pergi ke mana.',
      'Akhirnya aku ikut keluar dari map itu. Pas dicek, ternyata kamu udah masuk ke map lain.',
      'Tanpa mikir panjang, aku langsung nyusul dan nyamperin kamu di map baru itu.',
    ],
  },
  ch4: {
    number: 'Chapter 04',
    label: 'Salah Paham Kecil',
    title: 'Biar Aku Jelasin Dulu.',
    paragraphs: [
      'Setelah aku menjelaskan soal dua pemain cewek tadi, meminta maaf, dan kamu bilang nggak apa-apa, kita ternyata masih sempat ngobrol sebentar di map itu.',
      'Nggak lama kemudian, salah satu dari kita keluar untuk pindah map. Kita lanjut bermain dan ngobrol sampai malam.',
      'Waktu itu sekitar jam sembilan malam. Sampai akhirnya sekitar jam sepuluh, aku memutuskan untuk keluar dan pamit sama kamu.',
      'Tapi sebelum aku pergi, kamu sempat bilang kalau aku ini bocil. WKWKWK.',
      "Entah kenapa, sejak saat itu setiap kali kamu bilang aku bocil, aku selalu punya jawaban yang sama: 'Bocilnya kamu.'",
      'Sederhana memang, tapi justru hal-hal kecil seperti ini yang akhirnya menjadi candaan khas di antara kita.',
    ],
  },
  ch5: {
    number: 'Chapter 05',
    label: 'Hari-Hari yang Jadi Kenangan',
    title: 'Entah Kenapa, Kita Terus Ketemu.',
    paragraphs: [
      'Hari-hari berikutnya, aku jadi semakin sering mengajak kamu bermain.',
      "Kadang aku langsung mengirim pesan, 'Main yuk, Ca.'",
      'Kadang juga ketika aku melihat kamu sedang online, tanpa pikir panjang aku langsung bergabung ke map tempat kamu bermain.',
      'Entah kenapa, aku selalu punya alasan untuk menghampiri kamu.',
      'Awalnya mungkin cuma ingin bermain bersama. Tapi lama-lama, aku sadar kalau aku memang senang menghabiskan waktu sama kamu.',
      'Aku nggak selalu menunggu kamu mengajakku. Justru sering kali aku yang lebih dulu mencari kamu.',
    ],
  },
  ch6: {
    number: 'Chapter 06',
    label: 'Voice Chat Pertama Kita',
    title: 'Suara di Balik Mic Roblox.',
    paragraphs: [
      'Sejak pertama kali kita bertemu di Roblox, kita sebenarnya sudah ngobrol menggunakan mic.',
      'Kamu menggunakan suara asli kamu, sedangkan aku menggunakan voice changer.',
      'Buat aku, menggunakan voice changer sudah menjadi kebiasaan. Jadi, setiap kali bermain dan ngobrol dengan orang lain, aku memang terbiasa menggunakan suara tersebut.',
      'Tapi ternyata, hal itu sempat menjadi masalah di antara kita.',
      'Kamu marah karena merasa aku nggak jujur mengenai suara asliku.',
      'Aku sebenarnya nggak bermaksud membuat kamu merasa dibohongi. Aku hanya sudah terlalu terbiasa menggunakan voice changer sampai nggak kepikiran kalau hal itu bisa membuat kamu merasa seperti itu.',
      'Lucunya, sampai sekarang kamu sebenarnya belum pernah mendengar suara asliku.',
      'Selama kita ngobrol lewat mic, suara yang kamu dengar selalu suara dari voice changer yang biasa aku gunakan.',
      'Mungkin buat kamu itu masih menjadi salah satu misteri kecil tentang aku. WKWK.',
    ],
  },
  ch7: {
    number: 'Chapter 07',
    label: 'Rasa Cemburu Pertama',
    title: 'Perasaan yang Mulai Berbeda.',
    paragraphs: [
      'Waktu itu kita masih sering bermain bersama di Roblox dan belum berpindah komunikasi ke Instagram. Kita juga belum mutualan, dan di dalam game kamu mengenalku dengan nama Angga.',
      'Awalnya aku cuma ingin ikut bermain di map tempat kamu berada. Tapi ternyata, saat aku masuk, aku melihat kamu sedang bersama P.',
      'Nggak lama kemudian, seorang teman perempuanmu yang berinisial A juga ikut bergabung ke map tersebut.',
      'Entah kenapa, ada perasaan yang sedikit berbeda waktu melihat kalian berdua.',
      'Aku mulai menjauh dan mencari teman lain untuk diajak bermain. Tapi beberapa kali kamu datang menghampiriku.',
      'Saat itu aku sempat berpikir bahwa mungkin kamu juga merasa kurang nyaman melihatku dekat dengan teman lain, meski aku tidak tahu pasti apa yang kamu rasakan. Dari situ aku mulai berpikir, sebenarnya kenapa aku merasa seperti ini?',
      'Aku sendiri belum tahu harus menyebut perasaan itu apa.',
      'Setelah beberapa kali mengalami kejadian serupa, aku akhirnya berpikir: "Ya sudah, kalau nanti aku main Roblox, sepertinya aku main sama Aca saja. Nggak perlu mencari teman lain." Itu murni keputusanku sendiri karena merasa lebih nyaman bermain denganmu, bukan tuntutan agar kamu tidak boleh bermain dengan teman lain.',
    ],
  },
  ch8: {
    number: 'Chapter 08',
    label: 'Perjalanan dari Roblox menuju Instagram',
    title: 'Dari Angga, Menjadi Al.',
    paragraphs: [
      'Setelah percakapan tentang mutualan itu, akhirnya kita memutuskan untuk saling mengikuti di Instagram.',
      'Awalnya kita sempat berencana menggunakan WhatsApp, tetapi akhirnya rencana itu berubah dan kita memilih Instagram.',
      'Sejak saat itu, Instagram menjadi tempat kita lebih sering berkomunikasi.',
      'Dari yang awalnya hanya bertemu dan bermain bersama di Roblox, akhirnya kita punya tempat untuk saling mengobrol di luar game.',
      'Setelah mulai mengobrol lewat DM Instagram, ada satu hal yang ingin aku jelaskan kepadamu.',
      'Selama bermain Roblox, kamu mengenalku dengan nama Angga. Tapi sebenarnya Angga hanyalah nama yang aku gunakan di Roblox.',
      'Nama asliku adalah Al.',
      'Lucu juga kalau diingat. Awalnya kamu mengenalku sebagai Angga, nama yang kupakai di Roblox.',
      'Tapi sekarang kamu sudah tahu, ada Al di balik nama Angga itu.',
      'Dan dari percakapan sederhana tersebut, kita mulai mengenal satu sama lain lebih jauh.',
    ],
  },
  ch9: {
    number: 'Chapter 09',
    label: 'Perhatian Kecil Setiap Malam',
    title: 'Jangan Tidur Terlalu Malam, Ca.',
    paragraphs: [
      'Semakin sering kita mengobrol, aku mulai memperhatikan hal-hal kecil tentang keseharianmu, termasuk waktu tidurmu.',
      'Kalau malam sudah larut dan kamu belum juga istirahat, aku biasanya mulai mengingatkan supaya kamu cepat tidur dan tidak terlalu lama menatap layar HP.',
      'Obrolan ringan soal mata panda dan masker mata itu pelan-pelan jadi salah satu bentuk perhatian kecil di antara kita.',
    ],
  },
  ch10: {
    number: 'Chapter 10',
    label: 'Morning Routine',
    title: 'Selamat Pagi, Aca.',
    paragraphs: [
      'Selain mengingatkanmu saat malam, aku juga mulai terbiasa mengawali hari dengan menyapa kamu di pagi hari—mulai dari mengucapkan morning, menanyakan apakah malamnya kita akan bermain Roblox lagi, sampai mengingatkanmu sarapan sebelum berangkat ke kampus.',
      'Obrolan tentang tugas kuliah, jadwal mendadak, dan saling menyemangati lewat DM Instagram itu pelan-pelan membuat komunikasi kita terasa jauh lebih dekat.',
      'Kebiasaan itu nggak berhenti di sapaan pagi saja. Kita juga terbiasa saling mengucapkan good morning dan good night, mengingatkan untuk makan dan menjaga kesehatan, serta saling memberi perhatian lewat pesan-pesan sederhana.',
      'Dari rutinitas kecil seperti itulah kita mulai terbiasa hadir dalam keseharian masing-masing.',
    ],
  },
  ch11: {
    number: 'Chapter 11',
    label: 'Morning, Morning, Good Night',
    title: 'Hal Sederhana yang Terus Berulang.',
    paragraphs: [
      'Lucunya, semua itu awalnya cuma sapaan sederhana. Tapi lama-lama menjadi kebiasaan yang selalu ada dalam hari-hari kita.',
      'Sampai sekarang, kita masih sering saling mengucapkan selamat pagi, menanyakan kabar, mengingatkan sarapan, menyemangati aktivitas masing-masing, dan mengucapkan selamat malam.',
      'Morning, morning, morning.',
      'Sampai akhirnya malam datang dan kita kembali mengucapkan good night.',
      'Mungkin terlihat biasa bagi orang lain, tapi buatku hal-hal kecil seperti ini punya arti tersendiri.',
    ],
  },
  ch12: {
    number: 'Chapter 12',
    label: 'Kabar Sebelum Main',
    title: 'Aku Selalu Bilang Dulu Sebelum Main.',
    paragraphs: [
      'Seiring berjalannya waktu, aku jadi terbiasa memberi tahu kamu kalau mau bermain Roblox.',
      'Bahkan rasanya ada yang kurang kalau aku langsung bermain tanpa bilang apa-apa.',
      'Kalau sampai lupa, biasanya aku tetap datang untuk bilang, "Maaf ya Ca, tadi aku lupa izin."',
      'Dan lucunya, kamu juga memperhatikan aktivitas Roblox-ku lewat notifikasi.',
      'Dari situ aku merasa kita sudah punya kebiasaan kecil yang menjadi bagian dari keseharian kita.',
    ],
  },
  ch13: {
    number: 'Chapter 13',
    label: 'Nggak Semuanya Selalu Mulus',
    title: 'Kita Juga Pernah Ada Cekcok Kecil.',
    paragraphs: [
      'Namanya juga makin dekat, kita juga pernah ngalamin salah paham kecil.',
      'Pernah waktu aku nyusul ke map kamu, kamu lagi aktif ngobrol sama teman-teman kamu, yaitu P yang cowok dan D yang cewek. Karena lihat kamu lagi asyik sama mereka, aku akhirnya cari teman main lain di map itu, sampai sempat ada cekcok kecil di antara kita.',
      'Tentu aja P dan D bukan orang jahat, dan kamu sama sekali nggak salah karena punya teman sendiri. Semua orang berhak punya teman dan kehidupan sosialnya masing-masing.',
      'Yang paling aku syukurin, sesudah cekcok kecil itu kita tetap saling nyamperin dan mau jelasin isi kepala masing-masing.',
    ],
  },
  ch14: {
    number: 'Chapter 14',
    label: 'Ketika kamu mulai menceritakan hal-hal yang tidak mudah untuk diceritakan.',
    title: 'Aku Tetap Suka Kamu.',
    paragraphs: [
      'Suatu malam, kamu mulai bercerita kepadaku bahwa kamu sedang mengalami mixed feelings karena ada masalah di kampus.',
      'Kamu bercerita bahwa kamu sedang menjadi bahan gosip dan mendapatkan tuduhan yang sangat menyakitkan dari orang lain. Kamu merasa sedih, lelah, kecewa, dan tidak habis pikir mengapa ada orang yang menyebarkan cerita negatif tentang dirimu—terlebih tuduhan itu sama sekali tidak sesuai dengan kenyataan yang kamu alami.',
      'Aku mencoba mendengarkan dengan tenang dan tidak memaksamu menceritakan hal yang masih terasa sensitif. Kalau kamu belum nyaman bercerita, tidak apa-apa, aku menghargainya. Aku juga mengingatkanmu agar tidak terlalu mendengarkan omongan negatif orang lain, tetap menjalankan rutinitasmu seperti biasa, dan tidak membiarkan perkataan orang menghancurkan semangatmu. Kapan pun kamu punya masalah, kamu boleh cerita ke aku.',
      'Malam itu aku belajar bahwa mengenal seseorang bukan hanya tentang mengetahui hal-hal menyenangkan dari dirinya.',
      'Ada kalanya seseorang datang dengan cerita yang berat, perasaan yang campur aduk, dan hal-hal yang mungkin sulit untuk diceritakan.',
      'Aku nggak tahu seberapa berat yang sedang kamu rasakan waktu itu. Tapi aku ingin kamu tahu bahwa ceritamu nggak membuat pandanganku terhadapmu berubah.',
      'Aku tetap melihat kamu sebagai Aca yang selama ini aku kenal.',
      'Dan ketika kamu bertanya apakah cerita panjangmu mengubah perasaanku, jawabanku sederhana:',
      'Aku tetap suka kamu.',
    ],
  },
  ch15: {
    number: 'Chapter 15',
    label: 'Ketika masa lalu kembali, sementara hatiku mulai memilih seseorang yang baru.',
    title: 'Masa Lalu Datang, Tapi Perasaanku Tetap Sama.',
    paragraphs: [
      'Suatu hari aku ingin bercerita kepadamu bahwa mantanku tiba-tiba kembali menghubungiku, setelah sebelumnya dialah yang meminta putus dengan alasan ingin berteman saja. Hubungan kami dahulu berlangsung sekitar empat bulan dan juga merupakan hubungan virtual.',
      'Kamu sempat bertanya tentang hubungan itu, alasan putus, dan bagaimana perasaanku ketika dia kembali. Aku menjelaskan sejujurnya bahwa aku tidak berniat kembali ke masa lalu, tidak lagi berharap kepadanya, dan sudah menyukai perempuan lain—yaitu kamu, Aca. Aku justru ingin membangun kedekatan dan mengenalmu lebih jauh.',
      'Ketika aku sedang bermain Roblox dan mantanku kembali menghampiri, aku langsung memilih keluar dari map karena tidak ingin kembali terlibat dengan masa lalu dan ingin menjaga perasaanmu. Kamu sempat khawatir hanya menjadi pilihan kedua atau pilihan sementara, jadi aku tegaskan bahwa ketika sudah menyukai seseorang aku tidak akan sengaja mendekati orang lain. Jika tidak tertarik, biasanya aku memilih menjauh—bukan terus menghubungi dan mencarimu seperti selama ini.',
      'Kamu juga sempat menyampaikan dengan jujur bahwa komunikasi kita terkadang masih terasa agak ganjal karena sejak pertama bertemu di Roblox kamu memakai suara asli, sementara aku masih terbiasa memakai voice changer sampai sekarang kamu belum mengetahui suara asliku. Bukan untuk memaksa, kamu hanya berharap kita bisa berkomunikasi lebih dekat dan aku lebih percaya diri memakai suara asliku. Aku menjelaskan bahwa memakai voice changer sudah menjadi kebiasaanku, bukan niat membohongimu, dan aku berjanji akan mencoba memakai suara asliku saat kita bermain bersama berikutnya.',
      'Lucu juga, ketika masa lalu tiba-tiba datang kembali, aku justru sedang berusaha mengenal seseorang yang baru.',
      'Aku nggak ingin kembali ke cerita yang sudah selesai. Ada seseorang yang sekarang lebih ingin aku kenal, lebih ingin aku ajak bicara, dan lebih ingin aku temui setiap kali membuka Roblox.',
      'Mungkin aku belum sempurna dalam menunjukkan perasaanku. Bahkan masih ada hal tentang diriku yang belum kamu ketahui, termasuk suara asliku.',
      'Tapi satu hal yang ingin aku tegaskan, aku tidak sedang menjadikanmu pilihan kedua.',
      'Aku memilih untuk tetap mengenalmu, Aca.',
      'Karena meskipun masa lalu datang kembali, perasaanku kepadamu tetap sama.',
    ],
  },
  ch16: {
    number: 'Chapter 16',
    label: 'Yang Aku Rasain Buat Kamu',
    title: 'Kayaknya Ini Lebih dari Sekadar Teman.',
    paragraphs: [
      'Awalnya aku cuma seseorang yang kebetulan mampir ke tempat kamu sedang memancing.',
      'Aku bahkan nggak pernah menyangka kalau pertanyaan random tentang Abun itu akan membawa kita sampai sejauh ini.',
      'Dari yang awalnya cuma teman bermain, sekarang kamu menjadi seseorang yang kutunggu kabarnya.',
      'Aku mulai terbiasa mencari kamu saat online, menunggu pesanmu di pagi hari, dan mengucapkan selamat malam sebelum tidur.',
      'Jujur, aku pernah cemburu. Aku pernah takut kehilangan kamu. Mungkin karena tanpa sadar aku sudah menyimpan perasaan yang lebih dari sekadar teman.',
      'Aku nggak tahu apakah kamu merasakan hal yang sama.',
      'Tapi aku ingin jujur. Aku suka sama kamu, Aca.',
      'Aku ingin mengenalmu lebih jauh dan membuat lebih banyak cerita bersama kamu.',
    ],
  },
};

export function StoryChapters({
  chapterId,
  abunReply,
  onSaveAbunReply,
  onNext,
  onPrev,
}: StoryChaptersProps) {
  const chapter = CHAPTER_DATA[chapterId];
  const isConfessionChapter = chapterId === 'ch16';
  const [replyWarning, setReplyWarning] = useState(false);

  const handleNextClick = () => {
    if (chapterId === 'ch1' && !abunReply.trim()) {
      setReplyWarning(true);
      return;
    }
    setReplyWarning(false);
    onNext();
  };

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 pb-28 sm:pb-16">
      {isConfessionChapter ? (
        /* Tata letak emosional & minimalis untuk Chapter 11 */
        <motion.div
          key={chapterId}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto space-y-8"
        >
          <div className="text-center space-y-3">
            <p className="text-xs tracking-widest uppercase text-[#D99BB7]">
              {chapter.number} · {chapter.label}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FFF9FC] leading-tight">
              {chapter.title}
            </h2>
          </div>

          <div className="relative rounded-3xl bg-[#1B2742]/75 border border-[#F2B8CF]/25 p-6 sm:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.35)] overflow-hidden">
            <div className="mb-8 rounded-2xl overflow-hidden h-44 sm:h-52 relative border border-[#F2B8CF]/15">
              <img
                src={LETTER_IMAGE}
                alt="Ilustrasi surat malam dan bunga lavender"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B2742] via-transparent to-transparent" />
            </div>

            <TypingText
              paragraphs={chapter.paragraphs}
              speedMs={15}
              paragraphClassName="text-base sm:text-lg text-[#FFF9FC]/95 leading-relaxed sm:leading-[1.8]"
            />

            <div className="mt-8 pt-6 border-t border-[#F2B8CF]/15 flex items-center justify-between text-xs text-[#C9BCE8]">
              <span>Ditulis oleh Al</span>
              <span className="inline-flex items-center gap-1.5 text-[#F2B8CF]">
                <Heart className="w-3.5 h-3.5 fill-[#F2B8CF]" />
                <span>Dari hati, buat kamu</span>
              </span>
            </div>
          </div>

          <ChapterNavigation
            onPrev={onPrev}
            onNext={handleNextClick}
            nextLabel="Lanjut ke Halaman Terakhir"
          />
        </motion.div>
      ) : (
        /* Tata letak 2 kolom seimbang untuk Chapter lainnya */
        <motion.div
          key={chapterId}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Kolom narasi cerita */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs tracking-widest uppercase text-[#D99BB7]">
                  {chapter.number} · {chapter.label}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FFF9FC] leading-[1.14]">
                  {chapter.title}
                </h2>
              </div>

              <div className="rounded-2xl bg-[#1B2742]/70 border border-[#C9BCE8]/15 p-6 sm:p-7">
                <TypingText
                  paragraphs={chapter.paragraphs}
                  speedMs={14}
                  paragraphClassName="text-sm sm:text-base text-[#FFF9FC]/90 leading-[1.75]"
                />
              </div>

              <div className="hidden lg:block pt-2 space-y-2.5">
                {replyWarning && chapterId === 'ch1' && (
                  <p className="text-xs text-[#F2B8CF]">
                    Balas dulu chat &ldquo;Aca, mana Abunnya?&rdquo; di sebelah kanan sebelum lanjut ya.
                  </p>
                )}
                <ChapterNavigation onPrev={onPrev} onNext={handleNextClick} />
              </div>
            </div>

            {/* Kolom visual / adegan interaktif */}
            <div className="lg:col-span-6 space-y-5">
              {chapterId === 'ch1' && (
                <div className="space-y-4">
                  <div className="rounded-2xl overflow-hidden border border-[#C9BCE8]/20 h-44 sm:h-52 relative bg-[#1B2742]">
                    <img
                      src={LAKE_IMAGE}
                      alt="Suasana danau senja di bawah langit malam berbintang"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10182C]/90 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-[#FFF9FC]/90">
                      <span>Indo Hangout · Pinggir Danau</span>
                      <span className="text-[#F2B8CF]">Lagi mancing sendirian</span>
                    </div>
                  </div>
                  <FirstEncounterInteractiveChat
                    savedReply={abunReply}
                    onSaveReply={(reply) => {
                      onSaveAbunReply(reply);
                      setReplyWarning(false);
                    }}
                  />
                </div>
              )}

              {chapterId === 'ch2' && (
                <div className="rounded-2xl bg-[#1B2742]/80 border border-[#C9BCE8]/20 p-6 sm:p-8 space-y-6">
                  <div className="space-y-1">
                    <p className="text-xs text-[#D99BB7] uppercase tracking-wider">
                      Potongan Momen
                    </p>
                    <h3 className="font-serif text-2xl text-[#FFF9FC]">
                      Suasana Tenang &amp; Fitur Carry
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#10182C]/70 border border-[#C9BCE8]/15 p-4 space-y-1.5">
                      <p className="text-xs font-semibold text-[#F2B8CF]">01 · Nyari Tempat Tenang</p>
                      <p className="text-sm text-[#FFF9FC]/85 leading-relaxed">
                        Aku ngusir pemain yang bikin keributan supaya kamu nggak keganggu suasana berisik.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#10182C]/70 border border-[#C9BCE8]/15 p-4 space-y-1.5">
                      <p className="text-xs font-semibold text-[#C9BCE8]">02 · Fitur Carry di Roblox</p>
                      <p className="text-sm text-[#FFF9FC]/85 leading-relaxed">
                        Aku gendong kamu keliling map—momen simpel yang lucu sebelum suasana mendadak sepi.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#10182C]/70 border border-[#D99BB7]/25 p-4 space-y-1.5">
                      <p className="text-xs font-semibold text-[#D99BB7]">03 · Kamu Tiba-Tiba Keluar</p>
                      <p className="text-sm text-[#FFF9FC]/85 leading-relaxed">
                        Aku keasyikan ngobrol sama dua pemain cewek, dan nggak lama kamu langsung keluar dari game.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {chapterId === 'ch3' && <MapWarpTransition imageSrc={BRIDGE_IMAGE} />}

              {chapterId === 'ch4' && <BocilJokeChatScene />}

              {chapterId === 'ch5' && (
                <RobloxChatScene
                  key="ch5"
                  mapLabel="Roblox · Kebiasaan Kita"
                  subtitle="Saat aku lebih dulu ngajak atau nyusul kamu main"
                  typingMode
                  footerNote="Ilustrasi kebiasaan kita saat sering main bareng—bukan potongan chat asli."
                  messages={[
                    {
                      id: 'c5-1',
                      sender: 'Al',
                      text: 'Main yuk, Ca.',
                    },
                    {
                      id: 'c5-2',
                      sender: 'Aca',
                      text: 'Main di mana?',
                    },
                    {
                      id: 'c5-3',
                      sender: 'Al',
                      text: 'Aku lihat kamu lagi online, aku join ya.',
                    },
                    {
                      id: 'c5-4',
                      sender: 'Aca',
                      text: 'Wkwk, iya sini.',
                    },
                  ]}
                />
              )}

              {chapterId === 'ch6' && <VoiceChatScene />}

              {chapterId === 'ch7' && <JealousyToMutualScene />}

              {chapterId === 'ch8' && (
                <div className="space-y-5">
                  <RobloxToInstagramTransitionScene />
                  <InstagramDMChatCard
                    key="ch8-ig-name"
                    subtitle="DM Instagram · Dari Angga, Menjadi Al"
                    footerLabel="DM Instagram"
                    messages={CHAPTER_EIGHT_DM_MESSAGES}
                  />
                </div>
              )}

              {chapterId === 'ch9' && (
                <InstagramDMChatCard
                  key="ch9-ig-night"
                  subtitle="DM Instagram · Perhatian kecil setiap malam"
                  footerLabel="DM Instagram"
                  messages={[
                    { id: 'c9-1', sender: 'Al', text: 'Oke Aca, tidur Ca udah malam.' },
                    { id: 'c9-2', sender: 'Aca', text: 'OTW bos bentar lagi.' },
                    { id: 'c9-3', sender: 'Al', text: 'Awas jadi panda matanya.' },
                    { id: 'c9-4', sender: 'Aca', text: 'Udah hitam gimana ya ngilanginnya?' },
                    {
                      id: 'c9-5',
                      sender: 'Al',
                      text: 'Tidur cepat, terus jangan lama pegang HP. Pakai masker mata. Ada tuh masker untuk kantong mata.',
                    },
                    { id: 'c9-6', sender: 'Aca', text: 'Mana bisa, nggak works' },
                    { id: 'c9-7', sender: 'Al', text: 'bisa loh' },
                  ]}
                />
              )}

              {chapterId === 'ch10' && (
                <InstagramDMChatCard
                  key="ch10-ig-morning"
                  subtitle="DM Instagram · Morning routine"
                  footerLabel="DM Instagram"
                  messages={[
                    { id: 'c10-1', sender: 'Al', text: 'Morning, Aca.' },
                    { id: 'c10-2', sender: 'Aca', text: 'Morn Angga.' },
                    { id: 'c10-3', sender: 'Al', text: 'Morn, nanti malam main nggak, Aca?' },
                    {
                      id: 'c10-4',
                      sender: 'Al',
                      text: 'BTW jangan lupa sarapan, nanti di kampus sakit perut tuh.',
                    },
                    {
                      id: 'c10-5',
                      sender: 'Aca',
                      text: 'Kayaknya enggak, aku mau ngerjain tugas.',
                    },
                    { id: 'c10-6', sender: 'Aca', text: 'Ini juga sambil ngerjain.' },
                    { id: 'c10-7', sender: 'Al', text: 'Ya udah, semangat Ca.' },
                    { id: 'c10-8', sender: 'Aca', text: 'Semangat juga uasnya.' },
                    {
                      id: 'c10-9',
                      sender: 'Aca',
                      text: 'Aku udah mandi bejir, barusan infonya.',
                    },
                    {
                      id: 'c10-10',
                      sender: 'Al',
                      text: 'Ah, ya nggak apa-apa lah mandi pagi biar seger.',
                    },
                    { id: 'c10-11', sender: 'Al', text: 'Biasa dosen begitu, maklumin aja.' },
                  ]}
                />
              )}

              {chapterId === 'ch11' && <MorningNightLoopScene />}

              {chapterId === 'ch12' && <KabarSebelumMainScene />}

              {chapterId === 'ch13' && (
                <div className="rounded-2xl bg-[#1B2742]/80 border border-[#C9BCE8]/20 p-6 sm:p-8 space-y-5">
                  <div className="flex items-center gap-2 text-xs text-[#F2B8CF]">
                    <Sparkles className="w-4 h-4" />
                    <span>Saling Mengerti</span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#FFF9FC]">
                    Ruang Pertemanan &amp; Tetap Kembali
                  </h3>
                  <p className="text-sm text-[#FFF9FC]/85 leading-relaxed">
                    Waktu kamu lagi seru ngobrol sama P dan D, aku sempat nyari teman main lain di map itu dan kita sempat cekcok sebentar.
                  </p>
                  <div className="border-t border-[#C9BCE8]/15 pt-4 space-y-3 text-sm text-[#C9BCE8] leading-relaxed">
                    <p>
                      Buat aku, wajar banget kalau kamu punya teman dekat seperti P dan D. Kamu nggak salah sama sekali karena menghabiskan waktu bareng teman-temanmu—semua orang punya lingkaran sosialnya sendiri.
                    </p>
                    <p className="text-[#FFF9FC]">
                      Yang bikin aku ngerasa kita spesial bukan karena nggak pernah salah paham, tapi karena setelahnya kita tetap balik untuk saling jelasin.
                    </p>
                  </div>
                </div>
              )}

              {chapterId === 'ch14' && (
                <InstagramDMChatCard
                  key="ch14-ig-support"
                  subtitle="DM Instagram · Malam Itu"
                  footerLabel="DM Instagram"
                  messages={CHAPTER_FOURTEEN_DM_MESSAGES}
                />
              )}

              {chapterId === 'ch15' && (
                <div className="space-y-5">
                  <InstagramDMChatCard
                    key="ch15-ig-only-one"
                    subtitle="DM Instagram · Pilihan yang Sama"
                    footerLabel="DM Instagram"
                    messages={CHAPTER_FIFTEEN_DM_MESSAGES}
                  />

                  <div className="rounded-2xl bg-[#1B2742]/80 border border-[#C9BCE8]/20 p-5 sm:p-6 space-y-3.5 max-w-md mx-auto w-full">
                    <div className="rounded-xl bg-[#10182C]/70 border border-[#C9BCE8]/15 p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-[#F2B8CF]">
                        01 · Tidak Kembali ke Masa Lalu
                      </p>
                      <p className="text-xs text-[#FFF9FC]/85 leading-relaxed">
                        Saat mantannya dari hubungan virtual empat bulan kembali menghubungi dan
                        sempat menghampiri di Roblox, Al langsung keluar dari map demi menjaga
                        perasaan Aca.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#10182C]/70 border border-[#C9BCE8]/15 p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-[#C9BCE8]">
                        02 · Kepastian &amp; Kepercayaan
                      </p>
                      <p className="text-xs text-[#FFF9FC]/85 leading-relaxed">
                        Al menjelaskan tidak akan mendekati orang lain saat sudah menyukai
                        seseorang—kalau tidak tertarik dia memilih menjauh, bukan terus mencari
                        dan menghubungi Aca.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#10182C]/70 border border-[#D99BB7]/25 p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-[#D99BB7]">
                        03 · Janji Menggunakan Suara Asli
                      </p>
                      <p className="text-xs text-[#FFF9FC]/85 leading-relaxed">
                        Sejak awal di Roblox Aca memakai suara asli sementara Al terbiasa memakai
                        voice changer. Agar komunikasi lebih nyaman dan dekat, Al berjanji mencoba
                        memakai suara aslinya di permainan berikutnya.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigasi versi mobile */}
              <div className="lg:hidden pt-2 space-y-2.5">
                {replyWarning && chapterId === 'ch1' && (
                  <p className="text-xs text-[#F2B8CF]">
                    Balas dulu chat &ldquo;Aca, mana Abunnya?&rdquo; di atas sebelum lanjut ya.
                  </p>
                )}
                <ChapterNavigation onPrev={onPrev} onNext={handleNextClick} />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}

interface ChapterNavigationProps {
  onPrev: () => void;
  onNext: () => void;
  nextLabel?: string;
}

function ChapterNavigation({
  onPrev,
  onNext,
  nextLabel = 'Lanjut',
}: ChapterNavigationProps) {
  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <button
        type="button"
        onClick={onPrev}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1B2742] border border-[#C9BCE8]/25 text-sm font-medium text-[#FFF9FC] hover:border-[#F2B8CF]/50 transition-colors cursor-pointer whitespace-nowrap"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Sebelumnya</span>
      </button>

      <button
        type="button"
        onClick={onNext}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#F2B8CF] text-[#10182C] text-sm font-semibold hover:bg-[#FFF9FC] transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_24px_rgba(242,184,207,0.2)]"
      >
        <span>{nextLabel}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

const CHAPTER_EIGHT_DM_MESSAGES = [
  { id: 'c8-dm-1', sender: 'Al' as const, text: 'Hi ca' },
  { id: 'c8-dm-2', sender: 'Aca' as const, text: 'Sp yh' },
  { id: 'c8-dm-3', sender: 'Al' as const, text: 'Angga' },
  { id: 'c8-dm-4', sender: 'Aca' as const, text: 'Wkwk iya tahu' },
  { id: 'c8-dm-5', sender: 'Al' as const, text: 'Siapa yah?' },
  { id: 'c8-dm-6', sender: 'Al' as const, text: 'Namaku bukan Angga, itu nama Roblox je.' },
  { id: 'c8-dm-7', sender: 'Aca' as const, text: 'Terus siapa?' },
  { id: 'c8-dm-8', sender: 'Al' as const, text: 'Alfa' },
  { id: 'c8-dm-9', sender: 'Aca' as const, text: 'Alif?' },
  { id: 'c8-dm-10', sender: 'Aca' as const, text: 'Oke Angga.' },
];

const CHAPTER_FOURTEEN_DM_MESSAGES = [
  {
    id: 'c14-dm-1',
    sender: 'Aca' as const,
    text: 'Aku tuh lagi mixed feeling, ada masalah di kampus.',
  },
  {
    id: 'c14-dm-2',
    sender: 'Al' as const,
    text: 'Masalah apa?',
  },
  {
    id: 'c14-dm-3',
    sender: 'Aca' as const,
    text: 'Sensitif sih kalau diceritain.',
  },
  {
    id: 'c14-dm-4',
    sender: 'Al' as const,
    text: 'Kalau nggak cerita nggak apa-apa kok, Ca. Aku hargain.',
  },
  {
    id: 'c14-dm-5',
    sender: 'Al' as const,
    text: 'Tapi jangan didengerin omongan mereka, anggap angin lalu aja.',
  },
  {
    id: 'c14-dm-6',
    sender: 'Al' as const,
    contextBefore:
      'Aca kemudian menceritakan tentang tuduhan dan gosip yang membuatnya sangat sedih.',
    text: 'Nggak usah didengar, Ca.',
  },
  {
    id: 'c14-dm-7',
    sender: 'Al' as const,
    text: 'Kamu kalau ada apa-apa cerita sama aku, Ca.',
  },
  {
    id: 'c14-dm-8',
    sender: 'Al' as const,
    text: 'Walaupun aku cuma orang baru di hidup kamu dan bukan siapa-siapa, tapi aku siap denger cerita kamu apa pun itu.',
  },
  {
    id: 'c14-dm-9',
    sender: 'Al' as const,
    contextBefore: 'Setelah Aca bercerita cukup panjang...',
    text: 'Nggak tahu ah, long text aku kan',
  },
  {
    id: 'c14-dm-10',
    sender: 'Aca' as const,
    slowEmotional: true,
    text: 'dari cerita aku ini merubah persepsi kamu terhadap aku?',
  },
  {
    id: 'c14-dm-11',
    sender: 'Al' as const,
    slowEmotional: true,
    text: 'Enggak, aku tetap suka kamu.',
  },
  {
    id: 'c14-dm-12',
    sender: 'Aca' as const,
    text: 'Alhamdulillah, makasih banyak ya.',
  },
];

const CHAPTER_FIFTEEN_DM_MESSAGES = [
  {
    id: 'c15-dm-1',
    sender: 'Aca' as const,
    contextBefore:
      'Al bercerita bahwa mantannya dari hubungan virtual empat bulan kembali menghubungi, padahal dulu minta putus dengan alasan ingin berteman saja. Al menegaskan sudah menyukai Aca, dan langsung keluar dari map Roblox saat mantannya sempat menghampiri.',
    text: 'Berarti aku second choice kamu dong?',
  },
  {
    id: 'c15-dm-2',
    sender: 'Al' as const,
    text: 'Enggak.',
  },
  {
    id: 'c15-dm-3',
    sender: 'Al' as const,
    slowEmotional: true,
    text: 'You are the only and one.',
  },
];

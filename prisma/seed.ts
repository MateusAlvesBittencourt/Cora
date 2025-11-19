import { PrismaClient } from '@prisma/client';
import { HashService } from '../src/auth/hash.service';

const prisma = new PrismaClient();
const hashService = new HashService();

export async function seedDatabase() {
  await prisma.user.createMany({
    data: [
      {
        user_id: '1e7b8f8e-8f8e-4f8e-8f8e-1e7b8f8e8f8e',
        name: 'Thiago Defini',
        email: 'thiago@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'admin',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: '2a7b8f8e-8f8e-4f8e-8f8e-2a7b8f8e8f8e',
        name: 'Francisco Coronel Pippi',
        email: 'francisco@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'parent',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 'p2-8f8e-8f8e-4f8e-8f8e-p2parent8f8e',
        name: 'Ana Paula Santos',
        email: 'ana.santos@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'parent',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 'p3-8f8e-8f8e-4f8e-8f8e-p3parent8f8e',
        name: 'Roberto Lima',
        email: 'roberto.lima@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'parent',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 'p4-8f8e-8f8e-4f8e-8f8e-p4parent8f8e',
        name: 'Juliana Costa',
        email: 'juliana.costa@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'parent',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 'p5-8f8e-8f8e-4f8e-8f8e-p5parent8f8e',
        name: 'Marcos Silva',
        email: 'marcos.silva@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'parent',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 'p6-8f8e-8f8e-4f8e-8f8e-p6parent8f8e',
        name: 'Patricia Mendes',
        email: 'patricia.mendes@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'parent',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 'p7-8f8e-8f8e-4f8e-8f8e-p7parent8f8e',
        name: 'Fernando Rocha',
        email: 'fernando.rocha@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'parent',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: '3b7b8f8e-8f8e-4f8e-8f8e-3b7b8f8e8f8e',
        name: 'Maria Eduarda Wendel Maia',
        email: 'maria@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's2-8f8e-8f8e-4f8e-8f8e-s2special8f8e',
        name: 'Dr. Carlos Mendes',
        email: 'carlos.mendes@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's3-8f8e-8f8e-4f8e-8f8e-s3special8f8e',
        name: 'Dra. Beatriz Souza',
        email: 'beatriz.souza@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's4-8f8e-8f8e-4f8e-8f8e-s4special8f8e',
        name: 'Dr. Eduardo Ribeiro',
        email: 'eduardo.ribeiro@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's5-8f8e-8f8e-4f8e-8f8e-s5special8f8e',
        name: 'Dra. Fernanda Oliveira',
        email: 'fernanda.oliveira@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's6-8f8e-8f8e-4f8e-8f8e-s6special8f8e',
        name: 'Dr. Gabriel Martins',
        email: 'gabriel.martins@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's7-8f8e-8f8e-4f8e-8f8e-s7special8f8e',
        name: 'Dra. Helena Alves',
        email: 'helena.alves@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's8-8f8e-8f8e-4f8e-8f8e-s8special8f8e',
        name: 'Dr. Igor Pereira',
        email: 'igor.pereira@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's9-8f8e-8f8e-4f8e-8f8e-s9special8f8e',
        name: 'Dra. Julia Cardoso',
        email: 'julia.cardoso@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
      {
        user_id: 's10-8f8e-8f8e-4f8e-8f8e-s10specia',
        name: 'Dr. Lucas Fernandes',
        email: 'lucas.fernandes@example.com',
        password: await hashService.hash('123@password'),
        user_type: 'specialist',
        profile_picture:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        creation_date: new Date(),
      },
    ],
  });

  const user = await prisma.user.findUnique({
    where: {
      email: 'thiago@example.com',
    },
  });
  if (!user) {
    throw new Error('Usuário não encontrado!');
  }

  const user2 = await prisma.user.findUnique({
    where: {
      email: 'francisco@example.com',
    },
  });
  if (!user2) {
    throw new Error('Usuário não encontrado!');
  }

  const user3 = await prisma.user.findUnique({
    where: {
      email: 'maria@example.com',
    },
  });
  if (!user3) {
    throw new Error('Usuário não encontrado!');
  }

  const parent2 = await prisma.user.findUnique({
    where: { email: 'ana.santos@example.com' },
  });
  const parent3 = await prisma.user.findUnique({
    where: { email: 'roberto.lima@example.com' },
  });
  const parent4 = await prisma.user.findUnique({
    where: { email: 'juliana.costa@example.com' },
  });
  const parent5 = await prisma.user.findUnique({
    where: { email: 'marcos.silva@example.com' },
  });
  const parent6 = await prisma.user.findUnique({
    where: { email: 'patricia.mendes@example.com' },
  });
  const parent7 = await prisma.user.findUnique({
    where: { email: 'fernando.rocha@example.com' },
  });

  const specialists = await prisma.user.findMany({
    where: { user_type: 'specialist' },
  });

  await prisma.specialistProfile.createMany({
    data: [
      {
        specialist_id: user3.user_id,
        specialty: 'Psicologia infantil',
        description:
          'Especialista em desenvolvimento infantil com 10 anos de experiência ajudando famílias.',
        council_number: 'CRP 12345',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'carlos.mendes@example.com',
        )!.user_id,
        specialty: 'Pediatria',
        description:
          'Pediatra com foco em desenvolvimento cognitivo e motor infantil.',
        council_number: 'CRM 23456',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'beatriz.souza@example.com',
        )!.user_id,
        specialty: 'Psicopedagogia',
        description:
          'Especialista em dificuldades de aprendizagem e educação inclusiva.',
        council_number: 'CRP 34567',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'eduardo.ribeiro@example.com',
        )!.user_id,
        specialty: 'Terapia Ocupacional',
        description:
          'Terapeuta ocupacional com expertise em desenvolvimento sensorial.',
        council_number: 'CREFITO 45678',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'fernanda.oliveira@example.com',
        )!.user_id,
        specialty: 'Fonoaudiologia',
        description:
          'Fonoaudióloga especializada em comunicação e linguagem infantil.',
        council_number: 'CRFa 56789',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'gabriel.martins@example.com',
        )!.user_id,
        specialty: 'Neuropsicologia',
        description:
          'Neuropsicólogo com foco em avaliação e reabilitação cognitiva.',
        council_number: 'CRP 67890',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'helena.alves@example.com',
        )!.user_id,
        specialty: 'Psicologia Escolar',
        description:
          'Psicóloga escolar com experiência em orientação vocacional e adaptação.',
        council_number: 'CRP 78901',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'igor.pereira@example.com',
        )!.user_id,
        specialty: 'Psicoterapia Infantil',
        description:
          'Psicoterapeuta especializado em terapia lúdica e abordagem cognitivo-comportamental.',
        council_number: 'CRP 89012',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'julia.cardoso@example.com',
        )!.user_id,
        specialty: 'Orientação Parental',
        description: 'Especialista em orientação de pais e dinâmica familiar.',
        council_number: 'CRP 90123',
      },
      {
        specialist_id: specialists.find(
          (s) => s.email === 'lucas.fernandes@example.com',
        )!.user_id,
        specialty: 'Psicologia do Desenvolvimento',
        description:
          'Psicólogo com foco em desenvolvimento emocional e social na infância.',
        council_number: 'CRP 01234',
      },
    ],
  });

  await prisma.child.createMany({
    data: [
      {
        child_id: '4c7b8f8e-8f8e-4f8e-8f8e-4c7b8f8e8f8e',
        name: 'Ana Clara',
        birth_date: new Date('2018-06-15'),
        age_group: '4 a 6 anos',
        parent_id: user2.user_id,
      },
      {
        child_id: '5d7b8f8e-8f8e-4f8e-8f8e-5d7b8f8e8f8e',
        name: 'João Pedro',
        birth_date: new Date('2016-09-20'),
        age_group: '7 a 12 anos',
        parent_id: user2.user_id,
      },
      {
        child_id: 'ch3-8f8e-8f8e-4f8e-8f8e-child38f8e',
        name: 'Sofia Oliveira',
        birth_date: new Date('2018-03-10'),
        age_group: '4 a 6 anos',
        parent_id: parent2!.user_id,
      },
      {
        child_id: 'ch4-8f8e-8f8e-4f8e-8f8e-child48f8e',
        name: 'Miguel Santos',
        birth_date: new Date('2017-11-25'),
        age_group: '4 a 6 anos',
        parent_id: parent3!.user_id,
      },
      {
        child_id: 'ch5-8f8e-8f8e-4f8e-8f8e-child58f8e',
        name: 'Laura Costa',
        birth_date: new Date('2014-07-08'),
        age_group: '13 a 17 anos',
        parent_id: parent4!.user_id,
      },
      {
        child_id: 'ch6-8f8e-8f8e-4f8e-8f8e-child68f8e',
        name: 'Pedro Henrique',
        birth_date: new Date('2015-02-14'),
        age_group: '7 a 12 anos',
        parent_id: parent5!.user_id,
      },
      {
        child_id: 'ch7-8f8e-8f8e-4f8e-8f8e-child78f8e',
        name: 'Beatriz Almeida',
        birth_date: new Date('2017-05-20'),
        age_group: '7 a 12 anos',
        parent_id: parent5!.user_id,
      },
      {
        child_id: 'ch8-8f8e-8f8e-4f8e-8f8e-child88f8e',
        name: 'Gabriel Mendes',
        birth_date: new Date('2016-12-03'),
        age_group: '7 a 12 anos',
        parent_id: parent6!.user_id,
      },
      {
        child_id: 'ch9-8f8e-8f8e-4f8e-8f8e-child98f8e',
        name: 'Valentina Rocha',
        birth_date: new Date('2013-09-18'),
        age_group: '7 a 12 anos',
        parent_id: parent7!.user_id,
      },
      {
        child_id: 'ch10-8f8e-8f8e-4f8e-8f8e-child10',
        name: 'Heitor Silva',
        birth_date: new Date('2018-04-25'),
        age_group: '4 a 6 anos',
        parent_id: parent7!.user_id,
      },
    ],
  });

  const child1 = await prisma.child.findUnique({
    where: {
      child_id: '4c7b8f8e-8f8e-4f8e-8f8e-4c7b8f8e8f8e',
    },
  });
  if (!child1) {
    throw new Error('Criança não encontrada!');
  }

  const child2 = await prisma.child.findUnique({
    where: {
      child_id: '5d7b8f8e-8f8e-4f8e-8f8e-5d7b8f8e8f8e',
    },
  });
  if (!child2) {
    throw new Error('Criança não encontrada!');
  }

  await prisma.module.createMany({
    data: [
      {
        module_id: 'mod1-8f8e-8f8e-4f8e-8f8e-module1',
        title: 'Conhecendo Meu Corpo',
        synopsis:
          'Aprenda como conversar com crianças sobre as partes do corpo, higiene íntima e diferenças entre meninos e meninas de forma leve e educativa.',
        thumbnail:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        age_group: ['5 a 7 anos'],
        user_id: user3.user_id,
      },
      {
        module_id: 'mod2-8f8e-8f8e-4f8e-8f8e-module2',
        title: 'Limites e Consentimento',
        synopsis:
          'Ensine conceitos de privacidade, respeito ao próprio corpo e ao corpo do outro, e a importância de dizer "não".',
        thumbnail:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        age_group: ['5 a 7 anos'],
        user_id: specialists.find(
          (s) => s.email === 'beatriz.souza@example.com',
        )!.user_id,
      },
      {
        module_id: 'mod3-8f8e-8f8e-4f8e-8f8e-module3',
        title: 'Mudanças no Corpo',
        synopsis:
          'Prepare as crianças para as mudanças da puberdade: desenvolvimento físico, emoções e cuidados com o corpo.',
        thumbnail:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        age_group: ['7 a 12 anos'],
        user_id: specialists.find(
          (s) => s.email === 'eduardo.ribeiro@example.com',
        )!.user_id,
      },
      {
        module_id: 'mod4-8f8e-8f8e-4f8e-8f8e-module4',
        title: 'Relacionamentos Saudáveis',
        synopsis:
          'Aborde amizade, respeito, comunicação e como identificar comportamentos inadequados.',
        thumbnail:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        age_group: ['7 a 12 anos'],
        user_id: specialists.find(
          (s) => s.email === 'helena.alves@example.com',
        )!.user_id,
      },
      {
        module_id: 'mod5-8f8e-8f8e-4f8e-8f8e-module5',
        title: 'Puberdade e Sexualidade',
        synopsis:
          'Converse sobre menstruação, ejaculação, mudanças emocionais, atração e identidade de gênero de forma acolhedora.',
        thumbnail:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        age_group: ['13 a 17 anos'],
        user_id: specialists.find(
          (s) => s.email === 'julia.cardoso@example.com',
        )!.user_id,
      },
    ],
  });

  // Add meaningful contents for each module created above
  await prisma.content.createMany({
    data: [
      // Module 1 - Conhecendo Meu Corpo (5-7 anos)
      {
        content_id: 'c-mod1-1',
        title: 'Partes do Corpo e Nomes Corretos',
        text: 'Apresente as principais partes do corpo com linguagem simples e os nomes corretos (pênis, vulva, barriga, braços, pernas). Use imagens educativas e atividades de desenho.',
        image:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        template: 'text_image',
        variant: 'lesson',
        block_id: 'mod1-block-1',
        module_id: 'mod1-8f8e-8f8e-4f8e-8f8e-module1',
      },
      {
        content_id: 'c-mod1-2',
        title: 'Higiene e Rotina',
        text: 'Exercícios práticos sobre higiene diária: banho, troca de roupa e higiene íntima apropriada para a idade.',
        image:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        template: 'text_image',
        variant: 'activity',
        block_id: 'mod1-block-2',
        module_id: 'mod1-8f8e-8f8e-4f8e-8f8e-module1',
      },

      // Module 2 - Limites e Consentimento (5-7 anos)
      {
        content_id: 'c-mod2-1',
        title: 'Meu Corpo, Minhas Regras',
        text: 'História curta para crianças mostrando situações onde dizer "não" é importante e como respeitar os limites dos outros.',
        image:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        template: 'story',
        variant: 'lesson',
        block_id: 'mod2-block-1',
        module_id: 'mod2-8f8e-8f8e-4f8e-8f8e-module2',
      },
      {
        content_id: 'c-mod2-2',
        title: 'Atividade: Sinais de Desconforto',
        text: 'Atividade para pais e crianças praticarem identificar sinais de desconforto e criar um plano de ação simples (falar com um adulto de confiança).',
        template: 'activity',
        variant: 'worksheet',
        block_id: 'mod2-block-2',
        module_id: 'mod2-8f8e-8f8e-4f8e-8f8e-module2',
      },

      // Module 3 - Mudanças no Corpo (8-10 anos)
      {
        content_id: 'c-mod3-1',
        title: 'O que é Puberdade?',
        text: 'Explicação sobre as mudanças físicas e emocionais que começam a ocorrer, com ênfase em normalização e cuidados.',
        template: 'text',
        variant: 'lesson',
        block_id: 'mod3-block-1',
        module_id: 'mod3-8f8e-8f8e-4f8e-8f8e-module3',
      },
      {
        content_id: 'c-mod3-2',
        title: 'Vídeo: Como lidar com mudanças no corpo',
        text: 'Vídeo educativo de 4 minutos explicando alterações na voz, crescimento de pelos e mudanças emocionais.',
        video_link: 'https://www.youtube.com/watch?v=INnieyJ_QPE',
        template: 'video',
        variant: 'media',
        block_id: 'mod3-block-2',
        module_id: 'mod3-8f8e-8f8e-4f8e-8f8e-module3',
      },

      // Module 4 - Relacionamentos Saudáveis (8-10 anos)
      {
        content_id: 'c-mod4-1',
        title: 'Amizade e Respeito',
        text: 'Dicas práticas para ensinar respeito mútuo, empatia e limites nas amizades.',
        template: 'text',
        variant: 'lesson',
        block_id: 'mod4-block-1',
        module_id: 'mod4-8f8e-8f8e-4f8e-8f8e-module4',
      },
      {
        content_id: 'c-mod4-2',
        title: 'Exercício: Conversa sobre sentimentos',
        text: 'Roteiro de conversa para pais ajudarem crianças a nomear emoções e praticar comunicação',
        template: 'activity',
        variant: 'guide',
        block_id: 'mod4-block-2',
        module_id: 'mod4-8f8e-8f8e-4f8e-8f8e-module4',
      },

      // Module 5 - Puberdade e Sexualidade (11+ anos)
      {
        content_id: 'c-mod5-1',
        title: 'Menstruação e Cuidados',
        text: 'Guia prático sobre menstruação: ciclo, higiene, absorventes e como lidar com dúvidas.',
        image:
          'https://test-bucket-cora.s3.us-east-2.amazonaws.com/uploads/nationalgeographic_2756832_0.webp',
        template: 'guide',
        variant: 'lesson',
        block_id: 'mod5-block-1',
        module_id: 'mod5-8f8e-8f8e-4f8e-8f8e-module5',
      },
      {
        content_id: 'c-mod5-2',
        title: 'Identidade e Atração',
        text: 'Conteúdo para conversar sobre identidade de gênero, orientação e respeito às diferenças.',
        template: 'text',
        variant: 'discussion',
        block_id: 'mod5-block-2',
        module_id: 'mod5-8f8e-8f8e-4f8e-8f8e-module5',
      },
    ],
  });

  const questions = await prisma.question.createManyAndReturn({
    data: [
      {
        question_id: 'q1-8f8e-8f8e-4f8e-8f8e-question1',
        title: 'Como explicar de onde vêm os bebês?',
        text: 'Minha filha de 6 anos perguntou de onde vêm os bebês. Como responder de forma adequada para a idade dela?',
        keywords: ['bebês', 'reprodução', 'conversa'],
        user_id: user2.user_id,
      },
      {
        question_id: 'q2-8f8e-8f8e-4f8e-8f8e-question2',
        title: 'Criança tocando as partes íntimas',
        text: 'Percebi que meu filho de 7 anos às vezes toca suas partes íntimas. Isso é normal? Como devo agir?',
        keywords: ['corpo', 'privacidade', 'desenvolvimento'],
        user_id: parent2!.user_id,
      },
      {
        question_id: 'q3-8f8e-8f8e-4f8e-8f8e-question3',
        title: 'Ensinar sobre consentimento',
        text: 'Qual a melhor forma de ensinar minha filha de 8 anos sobre consentimento e limites corporais?',
        keywords: ['consentimento', 'limites', 'respeito'],
        user_id: parent3!.user_id,
      },
      {
        question_id: 'q4-8f8e-8f8e-4f8e-8f8e-question4',
        title: 'Preparar para a menstruação',
        text: 'Minha filha tem 10 anos. Quando e como devo começar a conversar sobre menstruação?',
        keywords: ['menstruação', 'puberdade', 'conversa'],
        user_id: parent4!.user_id,
      },
      {
        question_id: 'q5-8f8e-8f8e-4f8e-8f8e-question5',
        title: 'Perguntas sobre sexo',
        text: 'Meu filho de 9 anos perguntou o que é sexo. Fiquei sem saber o que dizer. Como responder?',
        keywords: ['sexo', 'educação sexual', 'conversa'],
        user_id: parent5!.user_id,
      },
      {
        question_id: 'q6-8f8e-8f8e-4f8e-8f8e-question6',
        title: 'Diferenças entre meninos e meninas',
        text: 'Como explicar para crianças de 6 anos as diferenças entre meninos e meninas de forma simples?',
        keywords: ['corpo', 'diferenças', 'anatomia'],
        is_anonymous: true,
        user_id: parent6!.user_id,
      },
      {
        question_id: 'q7-8f8e-8f8e-4f8e-8f8e-question7',
        title: 'Puberdade precoce',
        text: 'Minha filha de 8 anos já está mostrando sinais de puberdade. Como abordar isso com ela?',
        keywords: ['puberdade', 'desenvolvimento', 'conversa'],
        user_id: parent7!.user_id,
      },
    ],
  });

  await prisma.reply.createMany({
    data: [
      {
        reply_id: 'r1-q1-8f8e-8f8e-4f8e-reply1q1',
        text: 'Use uma linguagem simples e honesta. Você pode dizer que o bebê cresce na barriga da mãe, em um lugar especial chamado útero.',
        is_anonymous: false,
        user_id: user3.user_id,
        question_id: questions[0].question_id,
      },
      {
        reply_id: 'r2-q1-8f8e-8f8e-4f8e-reply2q1',
        text: 'Eu usei um livro infantil ilustrado sobre o corpo humano. Ajudou muito a explicar de forma natural!',
        is_anonymous: false,
        user_id: parent2!.user_id,
        question_id: questions[0].question_id,
      },
      {
        reply_id: 'r3-q1-8f8e-8f8e-4f8e-reply3q1',
        text: 'O importante é responder apenas o que foi perguntado, sem entrar em detalhes desnecessários para a idade.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'julia.cardoso@example.com',
        )!.user_id,
        question_id: questions[0].question_id,
      },
      {
        reply_id: 'r1-q2-8f8e-8f8e-4f8e-reply1q2',
        text: 'Isso é completamente normal! Faz parte da descoberta do próprio corpo. Ensine que é algo privado e deve ser feito em particular.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'carlos.mendes@example.com',
        )!.user_id,
        question_id: questions[1].question_id,
      },
      {
        reply_id: 'r2-q2-8f8e-8f8e-4f8e-reply2q2',
        text: 'Evite criar vergonha ou culpa. Apenas reforce que certas coisas fazemos no banheiro ou no quarto, com a porta fechada.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'beatriz.souza@example.com',
        )!.user_id,
        question_id: questions[1].question_id,
      },
      {
        reply_id: 'r3-q2-8f8e-8f8e-4f8e-reply3q2',
        text: 'Passei pela mesma situação. Conversei de forma tranquila e isso parou de acontecer em público.',
        is_anonymous: false,
        user_id: parent4!.user_id,
        question_id: questions[1].question_id,
      },
      {
        reply_id: 'r1-q3-8f8e-8f8e-4f8e-reply1q3',
        text: 'Ensine que o corpo dela pertence a ela. Ninguém pode tocá-la de forma que a deixe desconfortável, nem mesmo familiares.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'fernanda.oliveira@example.com',
        )!.user_id,
        question_id: questions[2].question_id,
      },
      {
        reply_id: 'r2-q3-8f8e-8f8e-4f8e-reply2q3',
        text: 'Use exemplos práticos: "Se alguém pedir um abraço e você não quiser, pode dizer não". Isso fortalece a autonomia.',
        is_anonymous: false,
        user_id: user3.user_id,
        question_id: questions[2].question_id,
      },
      {
        reply_id: 'r3-q3-8f8e-8f8e-4f8e-reply3q3',
        text: 'Criei a regra do "não a estranhos" mas também sobre toques que a incomodam, mesmo de conhecidos. Ela entendeu bem.',
        is_anonymous: true,
        user_id: parent5!.user_id,
        question_id: questions[2].question_id,
      },
      {
        reply_id: 'r1-q4-8f8e-8f8e-4f8e-reply1q4',
        text: 'Comece agora! Explique as mudanças que virão: desenvolvimento dos seios, pelos, e a primeira menstruação. Normalize o assunto.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'julia.cardoso@example.com',
        )!.user_id,
        question_id: questions[3].question_id,
      },
      {
        reply_id: 'r2-q4-8f8e-8f8e-4f8e-reply2q4',
        text: 'Tenha absorventes em casa e mostre como usar. Isso tira o medo e a ansiedade quando acontecer.',
        is_anonymous: false,
        user_id: parent2!.user_id,
        question_id: questions[3].question_id,
      },
      {
        reply_id: 'r3-q4-8f8e-8f8e-4f8e-reply3q4',
        text: 'Explique que é algo natural e saudável, não uma doença. Muitas meninas têm medo por falta de informação.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'beatriz.souza@example.com',
        )!.user_id,
        question_id: questions[3].question_id,
      },
      {
        reply_id: 'r1-q5-8f8e-8f8e-4f8e-reply1q5',
        text: 'Responda de forma simples: "É quando duas pessoas adultas se amam e querem demonstrar carinho de forma íntima". Ajuste conforme a reação dele.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'igor.pereira@example.com',
        )!.user_id,
        question_id: questions[4].question_id,
      },
      {
        reply_id: 'r2-q5-8f8e-8f8e-4f8e-reply2q5',
        text: 'Pergunte primeiro o que ele acha que é. Às vezes a criança quer saber algo simples, e nós complicamos demais.',
        is_anonymous: false,
        user_id: user3.user_id,
        question_id: questions[4].question_id,
      },
      {
        reply_id: 'r3-q5-8f8e-8f8e-4f8e-reply3q5',
        text: 'Usei um livro de educação sexual infantil. Tem linguagem apropriada e ilustrações educativas, sem ser constrangedor.',
        is_anonymous: false,
        user_id: parent7!.user_id,
        question_id: questions[4].question_id,
      },
      {
        reply_id: 'r1-q6-8f8e-8f8e-4f8e-reply1q6',
        text: 'Use os nomes corretos: pênis e vulva. Diga que meninos têm pênis e meninas têm vulva, e ambos são normais e saudáveis.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'carlos.mendes@example.com',
        )!.user_id,
        question_id: questions[5].question_id,
      },
      {
        reply_id: 'r2-q6-8f8e-8f8e-4f8e-reply2q6',
        text: 'Evite apelidos como "pipiu" ou "perereca". Usar termos corretos ajuda a criança a se comunicar melhor e remove a vergonha.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'fernanda.oliveira@example.com',
        )!.user_id,
        question_id: questions[5].question_id,
      },
      {
        reply_id: 'r3-q6-8f8e-8f8e-4f8e-reply3q6',
        text: 'Expliquei também sobre a importância da higiene íntima de cada um. Foi uma conversa bem natural!',
        is_anonymous: true,
        user_id: parent6!.user_id,
        question_id: questions[5].question_id,
      },
      {
        reply_id: 'r1-q7-8f8e-8f8e-4f8e-reply1q7',
        text: 'Primeiro, consulte um pediatra para avaliar se é puberdade precoce. Se for, você pode tranquilizá-la dizendo que é normal, só está acontecendo antes.',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'carlos.mendes@example.com',
        )!.user_id,
        question_id: questions[6].question_id,
      },
      {
        reply_id: 'r2-q7-8f8e-8f8e-4f8e-reply2q7',
        text: 'Converse abertamente sobre as mudanças que ela verá: crescimento de pelos, odor corporal, desenvolvimento dos seios. Prepare-a emocionalmente.',
        is_anonymous: false,
        user_id: user3.user_id,
        question_id: questions[6].question_id,
      },
      {
        reply_id: 'r3-q7-8f8e-8f8e-4f8e-reply3q7',
        text: 'Reforce que cada corpo tem seu tempo. Algumas meninas desenvolvem mais cedo, outras mais tarde, e está tudo bem!',
        is_anonymous: false,
        user_id: specialists.find(
          (s) => s.email === 'julia.cardoso@example.com',
        )!.user_id,
        question_id: questions[6].question_id,
      },
    ],
  });
}

if (require.main === module) {
  seedDatabase()
    .catch((err: unknown) => {
      if (err instanceof Error) {
        // log message only (safe access to Error.message)
        // eslint-disable-next-line no-console
        console.error('Seed failed:', err.message);
      } else {
        // eslint-disable-next-line no-console
        console.error('Seed failed with non-error:', err);
      }
      process.exit(1);
    })
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    .finally(async () => {
      await prisma.$disconnect();
    });
}

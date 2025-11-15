import type { ChildDto } from '../types/user';

/**
 * Calcula a idade em anos a partir da data de nascimento
 */
export function calculateAge(birthDate: Date): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age;
}

/**
 * Deriva a faixa etária baseada na idade (usando a mesma lógica dos módulos)
 */
export function deriveAgeGroup(age: number): string {
  if (age <= 3) return 'até 3 anos';
  if (age <= 6) return '4 a 6 anos';
  if (age <= 10) return '7 a 10 anos';
  if (age <= 12) return '11 a 12 anos';
  if (age <= 15) return '13 a 15 anos';
  if (age <= 17) return '16 a 17 anos';
  return '18+ anos';
}

/**
 * Extrai faixas etárias únicas dos filhos do usuário
 */
export function getUniqueAgeGroupsFromChildren(children: ChildDto[]): string[] {
  if (!children || children.length === 0) return [];

  const ageGroups = new Set<string>();

  children.forEach(child => {
    // Primeiro tenta usar age_group existente (se disponível)
    if (child.age_group) {
      ageGroups.add(child.age_group);
    } else {
      // Se não tem age_group, calcula baseado na birth_date
      const age = calculateAge(child.birth_date);
      const derivedGroup = deriveAgeGroup(age);
      ageGroups.add(derivedGroup);
    }
  });

  return Array.from(ageGroups).sort();
}

/**
 * Verifica se deve mostrar o filtro de idade
 * Regra: mostrar apenas se houver 2 ou mais faixas etárias distintas
 */
export function shouldShowAgeFilter(children: ChildDto[]): boolean {
  const uniqueGroups = getUniqueAgeGroupsFromChildren(children);
  return uniqueGroups.length >= 2;
}
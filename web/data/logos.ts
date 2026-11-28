export const schoolLogos = Array.from({ length: 8 }, (_, index) => {
  const number = index + 1;
  return {
    name: `School name ${number}`,
    file: `/logos/school-name-${number}.svg`,
  };
});

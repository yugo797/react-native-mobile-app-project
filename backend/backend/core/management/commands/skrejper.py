import requests
from bs4 import BeautifulSoup
import re

from django.core.management.base import BaseCommand
from core.models import Faculty, Department, Subject

class Command(BaseCommand):
    help = "Scrape subjects from UCG to fill the database"

    def handle(self, *args, **kwargs):
        faculty_url = "https://www.ucg.ac.me/pmf"
        faculty_name = "Prirodno-matematički fakultet"

        response = requests.get(faculty_url)
        soup = BeautifulSoup(response.content, "html.parser")

        program_links = []

        for div in soup.find_all("div", class_="mega-menu-content"):
            for ul in div.find_all("ul", class_="sub-menu-container"):
                study_type = "Unknown"
                title_li = ul.find("li", class_="mega-menu-title")
                if title_li:
                    study_type_text = title_li.get_text(strip=True)
                    study_type = study_type_text.replace("studije", "").strip().capitalize()

                for li in ul.find_all("li", class_="menu-item"):
                    a = li.find("a", class_="menu-link")
                    if a and a.get("href") and "/studprog/" in a['href']:
                        program_links.append({
                            "url": "https://www.ucg.ac.me" + a["href"].strip(),
                            "department": a.get_text(strip=True),
                            "study_type": study_type
                        })

        total_inserted = 0

        for prog in program_links:
            try:
                prog_response = requests.get(prog["url"])
                prog_response.raise_for_status()
                prog_soup = BeautifulSoup(prog_response.content, "html.parser")
            except Exception as e:
                self.stdout.write(self.style.WARNING(f"Failed to fetch {prog['url']}: {e}"))
                continue

            page_study_type = prog["study_type"]
            for h5 in prog_soup.find_all("h5"):
                if "Nivo studija:" in h5.text:
                    page_study_type = h5.text.split("Nivo studija:")[-1].strip()
                    break

            courses = []
            table = prog_soup.find("table", id="spisak_predmeta")

            if table:
                for row in table.select("tbody tr"):
                    cols = row.find_all("td")
                    if len(cols) >= 6:
                        semester_text = cols[0].get_text(strip=True)
                        semester_digits = re.findall(r'\d+', semester_text)
                        semester = int(semester_digits[0]) if semester_digits else None
                        course = {
                            "name": cols[1].get_text(strip=True),
                            "semester": semester,
                            "ects": float(cols[4].get_text(strip=True).replace(",", ".")),
                            "faculty": faculty_name,
                            "department": prog["department"],
                            "study_type": page_study_type
                        }
                        courses.append(course)
            cnt = 0
            for course in courses:
                faculty_obj, _ = Faculty.objects.get_or_create(name=course["faculty"])
                dept_obj, _ = Department.objects.get_or_create(
                    name=course["department"],
                    faculty=faculty_obj
                )
                obj, created = Subject.objects.get_or_create(
                    name=course["name"],
                    ects=course["ects"],
                    semester=course["semester"],
                    department=dept_obj
                )
                if created:
                    cnt += 1
            self.stdout.write(self.style.SUCCESS(
                    f"{prog['department']} ({page_study_type}): Inserted {cnt} new subjects (out of {len(courses)} found)."
                ))
            total_inserted += cnt

        self.stdout.write(self.style.SUCCESS(f"Total new subjects inserted: {total_inserted}"))
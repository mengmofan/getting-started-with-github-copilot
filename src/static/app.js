document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.classList.remove("hidden");

    setTimeout(() => {
      messageDiv.classList.add("hidden");
    }, 5000);
  }

  async function refreshActivities() {
    await fetchActivities();
  }

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities", { cache: "no-store" });
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";
      activitySelect.innerHTML = '<option value="">-- Select an activity --</option>';

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;
        const participantItems = details.participants.length
          ? details.participants
              .map((participant) => {
                const participantItem = document.createElement("li");
                participantItem.className = "participant-item";

                const participantName = document.createElement("span");
                participantName.textContent = participant;

                const removeButton = document.createElement("button");
                removeButton.type = "button";
                removeButton.className = "participant-remove";
                removeButton.setAttribute("aria-label", `Remove ${participant} from ${name}`);
                removeButton.title = `Remove ${participant}`;
                removeButton.innerHTML = `
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M9 3.75h6a1.75 1.75 0 0 1 1.75 1.75V6H21a.75.75 0 0 1 0 1.5h-1.06l-.69 9.22A2.75 2.75 0 0 1 16.5 19.5h-9a2.75 2.75 0 0 1-2.75-2.78L4.06 7.5H3a.75.75 0 0 1 0-1.5h4.25v-.5A1.75 1.75 0 0 1 9 3.75Zm5.25 2V6h-5.5v-.25a.25.25 0 0 1 .25-.25h5a.25.25 0 0 1 .25.25Zm4.37 1.5H5.38l.67 8.97c.03.4.36.73.77.73h9a.75.75 0 0 0 .77-.73l.67-8.97ZM10.25 10a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5a.75.75 0 0 1 .75-.75Zm3.5 0a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5a.75.75 0 0 1 .75-.75Z" />
                  </svg>
                `;
                removeButton.addEventListener("click", async () => {
                  try {
                    const response = await fetch(
                      `/activities/${encodeURIComponent(name)}/signup?email=${encodeURIComponent(participant)}`,
                      {
                        method: "DELETE",
                      }
                    );

                    const result = await response.json();

                    if (response.ok) {
                      showMessage(result.message, "success");
                      await refreshActivities();
                    } else {
                      showMessage(result.detail || "An error occurred", "error");
                    }
                  } catch (error) {
                    showMessage("Failed to remove participant. Please try again.", "error");
                    console.error("Error removing participant:", error);
                  }
                });

                participantItem.append(participantName, removeButton);
                return participantItem;
              })
          : (() => {
              const emptyItem = document.createElement("li");
              emptyItem.className = "participant-empty";
              emptyItem.textContent = "No participants yet";
              return [emptyItem];
            })();

        const title = document.createElement("h4");
        title.textContent = name;

        const description = document.createElement("p");
        description.textContent = details.description;

        const meta = document.createElement("div");
        meta.className = "activity-meta";

        const schedule = document.createElement("p");
        schedule.innerHTML = `<strong>Schedule:</strong> ${details.schedule}`;

        const availability = document.createElement("p");
        availability.innerHTML = `<strong>Availability:</strong> ${spotsLeft} spots left`;

        const participantsSection = document.createElement("div");
        participantsSection.className = "participants-section";

        const participantsTitle = document.createElement("p");
        participantsTitle.className = "participants-title";
        participantsTitle.innerHTML = "<strong>Participants</strong>";

        const participantList = document.createElement("ul");
        participantList.className = "participants-list";
        participantItems.forEach((participantItem) => participantList.appendChild(participantItem));

        meta.append(schedule, availability);
        participantsSection.append(participantsTitle, participantList);
        activityCard.append(title, description, meta, participantsSection);

        activitiesList.appendChild(activityCard);

        // Add option to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        showMessage(result.message, "success");
        signupForm.reset();
        await refreshActivities();
      } else {
        showMessage(result.detail || "An error occurred", "error");
      }
    } catch (error) {
      showMessage("Failed to sign up. Please try again.", "error");
      console.error("Error signing up:", error);
    }
  });

  // Initialize app
  fetchActivities();
});

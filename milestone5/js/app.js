const RESULTS_PER_PAGE = 10;
const MAX_RESULTS = 50;

let currentPage = 1;
let currentSearch = "";
let currentDocs = [];

$(document).ready(function () {

    loadCollection();

    $("#searchForm").submit(function (e) {

        e.preventDefault();

        currentSearch = $("#searchInput").val().trim();

        if (!currentSearch) return;

        currentPage = 1;

        searchBooks();
    });

    $("#gridBtn").click(function () {

        $("#results")
            .removeClass("list-view");

        $("#collectionResults")
            .removeClass("list-view");
    });

    $("#listBtn").click(function () {

        $("#results")
            .addClass("list-view");

        $("#collectionResults")
            .addClass("list-view");
    });

    $("#nextBtn").click(function () {

        const totalPages =
            Math.ceil(currentDocs.length / RESULTS_PER_PAGE);

        if (currentPage < totalPages) {

            currentPage++;
            renderSearchResults();
        }

    });

    $("#prevBtn").click(function () {

        if (currentPage > 1) {

            currentPage--;
            renderSearchResults();
        }

    });

});

function showSpinner() {
    $("#spinner").removeClass("hidden");
}

function hideSpinner() {
    $("#spinner").addClass("hidden");
}

function searchBooks() {

    showSpinner();

    $.ajax({

        url:
            `https://openlibrary.org/search.json?q=${encodeURIComponent(currentSearch)}`,

        method: "GET",

        success(data) {

            currentDocs =
                data.docs.slice(0, MAX_RESULTS);

            renderSearchResults();

            hideSpinner();
        },

        error() {

            hideSpinner();

            $("#results").html(`
                <div class="alert alert-danger">
                    Unable to retrieve search results.
                </div>
            `);
        }

    });

}

function renderSearchResults() {

    $("#results").empty();

    if (currentDocs.length === 0) {

        $("#results").html(`

        <div class="col-12">

            <div class="alert alert-warning text-center">

                No matching books found.

            </div>

        </div>

        `);

        return;
    }

    const template =
        $("#book-template").html();

    const startIndex =
        (currentPage - 1) * RESULTS_PER_PAGE;

    const books =
        currentDocs.slice(
            startIndex,
            startIndex + RESULTS_PER_PAGE
        );

    $("#totalResultsCell")
        .text(currentDocs.length);

    $("#currentPageCell")
        .text(currentPage);

    books.forEach(book => {

        const view = {

            title:
                book.title || "No Title",

            author:
                book.author_name
                    ? book.author_name.join(", ")
                    : "Unknown Author",

            cover:
                book.cover_i
                    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                    : "https://via.placeholder.com/180x260?text=No+Cover",

            key:
                book.key
        };

        $("#results").append(`

        <div class="col-md-4 col-lg-3">

            ${Mustache.render(template, view)}

        </div>

        `);

    });

    const totalPages =
        Math.ceil(currentDocs.length / RESULTS_PER_PAGE);

    $("#pageInfo").text(
        `Page ${currentPage} of ${totalPages}`
    );

}

async function loadCollection() {

    showSpinner();

    $.ajax({

        url:
            "https://openlibrary.org/subjects/science_fiction.json?limit=10",

        success(data) {

            $("#collectionResults").empty();

            const template =
                $("#book-template").html();

            data.works.forEach(book => {

                const view = {

                    title: book.title,

                    author:
                        book.authors?.length
                            ? book.authors[0].name
                            : "Unknown Author",

                    cover:
                        book.cover_id
                            ? `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`
                            : "https://via.placeholder.com/180x260?text=No+Cover",

                    key:
                        book.key
                };

                $("#collectionResults").append(`

                <div class="col-md-4 col-lg-3">

                    ${Mustache.render(template, view)}

                </div>

                `);

            });

            hideSpinner();
        }

    });

}

$(document).on("click", ".book-card", function () {

    const workKey =
        $(this).data("key");

    showSpinner();

    $.ajax({

        url:
            `https://openlibrary.org${workKey}.json`,

        success(data) {

            const details = {

                title:
                    data.title,

                workId:
                    workKey,

                authors:
                    "Open Library",

                description:
                    typeof data.description === "object"
                        ? data.description.value
                        : data.description ||
                        "No description available.",

                language:
                    data.languages
                        ? `${data.languages.length} language(s)`
                        : "Not specified",

                cover:
                    data.covers?.length
                        ? `https://covers.openlibrary.org/b/id/${data.covers[0]}-L.jpg`
                        : "https://via.placeholder.com/250x350?text=No+Cover",

                subjects:
                    data.subjects
                        ? data.subjects.slice(0, 10)
                        : ["No Subjects"],

                link:
                    `https://openlibrary.org${workKey}`
            };

            $("#bookDetails").html(

                Mustache.render(
                    $("#details-template").html(),
                    details
                )

            );

            hideSpinner();
        }

    });

});

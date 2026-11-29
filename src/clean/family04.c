/*
 * Mã nhóm mẫu: family04
 * Người phụ trách: Nga
 * Chức năng: Phân loại tam giác.
 * Hồ sơ và quy ước nhập/xuất: docs/families/family04.md
 */
#include <stdio.h>
#include <math.h>
#define EPS 1e-6

/* Hàm 1: So sánh hai số thực với ngưỡng sai số EPS. */
int is_equal(double x, double y) {
    double diff = x - y;
    if (diff < 0.0) {
        diff = -diff;
    }
    if (diff <= EPS) {
        return 1;
    }
    return 0;
}

/* Hàm 2: Sắp xếp ba cạnh tăng dần bằng vòng lặp for để phân tích CFG. */
void sort_sides(double sides[3]) {
    int i, j;
    for (i = 0; i < 2; i++) {
        for (j = i + 1; j < 3; j++) {
            if (sides[i] > sides[j]) {
                double temp = sides[i];
                sides[i] = sides[j];
                sides[j] = temp;
            }
        }
    }
}

/* Hàm 3: Phân loại tam giác theo độ dài ba cạnh a, b, c. */
const char* classify_triangle(double a, double b, double c) {
    double sides[3] = {a, b, c};
    sort_sides(sides);

    if (sides[0] <= 0.0) {
        return "Khong phai tam giac";
    }

    /* Chuẩn hóa bằng cách chia cả ba cạnh cho cạnh lớn nhất. */
    double x = sides[0] / sides[2];
    double y = sides[1] / sides[2];

    if (x <= (1.0 - y) + EPS) {
        return "Khong phai tam giac";
    }

    if (is_equal(x, 1.0)) {
        return "Tam giac deu";
    }

    int is_right = is_equal(x * x + y * y, 1.0);
    int is_isosceles = is_equal(x, y) || is_equal(y, 1.0);

    if (is_right && is_isosceles) {
        return "Tam giac vuong can";
    } else if (is_right) {
        return "Tam giac vuong";
    } else if (is_isosceles) {
        return "Tam giac can";
    } else {
        return "Tam giac thuong";
    }
}

int main(void) {
    double a, b, c;

    if (scanf("%lf %lf %lf", &a, &b, &c) != 3) {
        fprintf(stderr, "Error: Du lieu dau vao khong hop le\n");
        return 1;
    }

    if (!isfinite(a) || !isfinite(b) || !isfinite(c)) {
        fprintf(stderr, "Error: Canh phai la so huu han\n");
        return 1;
    }

    const char* result = classify_triangle(a, b, c);
    printf("Ket qua: %s\n", result);

    return 0;
}
